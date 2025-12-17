import { computed, inject, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { usePageTemplateConfig } from "@/components/PageTemplate/config";
import { defaultOssApi } from "@/shared/utils/oss";
import { checkRes } from "@/shared/utils/checkRes";
import type {
  FileItem,
  UploadConfig,
  UploadDialogState,
  UploadProps,
} from "./types";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";

function compressUpload(image: HTMLImageElement, file: File) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const { width, height } = image;
  const scale = 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx?.clearRect(0, 0, canvas.width, canvas.height);
  ctx?.drawImage(image, 0, 0, canvas.width, canvas.height);
  const compressData = canvas.toDataURL(file.type || "image/jpeg", 0.7);
  return dataURItoBlob(compressData);
}

function dataURItoBlob(dataURI: string) {
  const byteString = atob(dataURI.split(",")[1]);
  const mimeString = dataURI.split(",")[0].split(":")[1].split(";")[0];
  const ia = new Uint8Array(byteString.length);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ia], { type: mimeString });
}

export function useUploadManager(props: UploadProps) {
  const pageTemplateConfig = usePageTemplateConfig();
  const uploadOSS = inject(
    "uploadOSS",
    pageTemplateConfig.dependencies.oss?.uploadOSS || defaultOssApi.uploadOSS
  );
  const deleteOSS = inject(
    "deleteOSS",
    pageTemplateConfig.dependencies.oss?.deleteOSS || defaultOssApi.deleteOSS
  );
  const updatedFormDataFun = inject("updatedFormDataFun", () => {});

  const formItemSize = useInjectedFormItemSize();

  const formRef = ref();
  const localFormData = ref<Record<string, FileItem[]>>({});
  const pendingUploads = ref<Record<string, FileItem[]>>({});

  const formRules = computed(() => {
    const rules: Record<string, any> = {};
    props.item.uploadConfigList.forEach((item) => {
      if (item.required) {
        rules[item.bizType] = [
          { required: true, message: `请上传${item.label}`, trigger: "blur" },
        ];
      }
    });
    return rules;
  });

  const uploadDialogData = reactive<UploadDialogState>({
    visible: false,
    title: "文件列表",
    currentItem: null,
  });

  let uploadTaskList: Array<() => Promise<any>> = [];

  async function startUploadTask() {
    if (uploadTaskList.length === 0) {
      return;
    }

    try {
      const uploadResponses = await Promise.all(
        uploadTaskList.map((task) => task())
      );
      uploadResponses.forEach(({ bizType, response }) => {
        localFormData.value[bizType] = response.data;
      });
      pendingUploads.value = {};
    } catch (error) {
      console.error("上传文件失败:", error);
      ElMessage.error("上传文件失败，请重试");
    } finally {
      uploadTaskList = [];
    }
  }

  async function validate() {
    Object.keys(pendingUploads.value).forEach((bizType) => {
      const pendingList = pendingUploads.value[bizType];
      if (!pendingList?.length) return;

      if (!localFormData.value[bizType]) {
        localFormData.value[bizType] = [];
      }

      localFormData.value[bizType].push(...pendingList);
      pendingUploads.value[bizType] = [];
    });

    try {
      await formRef.value.validate();

      const uploadRequestArray: Array<() => Promise<any>> = [];
      Object.keys(localFormData.value).forEach((bizType) => {
        if (localFormData.value[bizType].length > 0) {
          const formData = new FormData();
          formData.append("bizType", bizType);
          const filesToUpload = localFormData.value[bizType].filter(
            (file) => file.status === "pending" || file.status === "ready"
          );
          if (filesToUpload.length === 0) {
            return;
          }
          filesToUpload.forEach((file) => {
            formData.append("files", file.raw);
          });
          uploadRequestArray.push(() =>
            uploadOSS(formData).then((response) => ({
              bizType,
              response,
            }))
          );
        }
      });

      uploadTaskList = uploadRequestArray;

      return true;
    } catch (error: any) {
      Object.keys(localFormData.value).forEach((bizType) => {
        if (!localFormData.value[bizType]) {
          localFormData.value[bizType] = [];
        }
        localFormData.value[bizType] = localFormData.value[bizType].filter(
          (file) => !file.status || file.status === "success"
        );
      });

      console.error("上传表单验证失败:", error);
      if (error && typeof error === "object") {
        const errArray: string[] = [];
        Object.keys(error).forEach((key) => {
          const fieldError = error[key];
          if (Array.isArray(fieldError) && fieldError.length > 0) {
            fieldError.forEach((err) => {
              if (err?.message) {
                errArray.push(err.message);
              }
            });
          }
        });
        if (errArray.length > 0) {
          ElMessage.warning(errArray.join(", "));
        }
      }
      return false;
    }
  }

  function setFileList(fileList: FileItem[]) {
    const newFormData: Record<string, FileItem[]> = {};

    if (!fileList || fileList.length === 0) {
      props.item.uploadConfigList?.forEach((config) => {
        newFormData[config.bizType] = [];
      });
    } else {
      Object.keys(localFormData.value).forEach((key) => {
        newFormData[key] = [...(localFormData.value[key] || [])];
      });

      fileList.forEach((file) => {
        if (!newFormData[file.bizType]) {
          newFormData[file.bizType] = [];
        }

        file.name = file.originalName;
        newFormData[file.bizType].push(file);
      });
    }
    localFormData.value = newFormData;
    pendingUploads.value = {};
  }

  async function handleDownload(item: FileItem) {
    const bizType = item.bizType;
    const currentBizType = uploadDialogData.currentItem?.bizType;

    if (currentBizType && pendingUploads.value[currentBizType]) {
      const paddingUploadIndex = pendingUploads.value[currentBizType].findIndex(
        (f) => f.ossId === item.ossId
      );
      if (paddingUploadIndex !== -1) {
        const file = pendingUploads.value[currentBizType][paddingUploadIndex];
        const url = file.url;
        if (url) {
          window.open(url, "_blank");
        } else {
          ElMessage.error("文件URL不存在，无法下载");
        }
        return;
      }
    }

    const url = localFormData.value[bizType]?.find(
      (f) => f.ossId === item.ossId
    )?.url;
    if (url) {
      window.open(url, "_blank");
    } else {
      ElMessage.error("文件URL不存在，无法下载");
    }
  }

  async function handleRemove(item: FileItem) {
    const confirmResult = await ElMessageBox.confirm(
      "确定要删除该文件吗？",
      "删除确认",
      {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning",
      }
    ).catch(() => false);
    if (!confirmResult) {
      return;
    }

    const currentBizType = uploadDialogData.currentItem?.bizType;
    if (currentBizType && pendingUploads.value[currentBizType]) {
      const paddingUploadIndex = pendingUploads.value[currentBizType].findIndex(
        (f) => f.ossId === item.ossId
      );
      if (paddingUploadIndex !== -1) {
        pendingUploads.value[currentBizType].splice(paddingUploadIndex, 1);
        return;
      }
    }

    const res = await deleteOSS(item.ossId);
    if (checkRes(res, { logger: console })) {
      ElMessage.success("删除成功");
      localFormData.value[item.bizType] = localFormData.value[
        item.bizType
      ]?.filter((f) => f.ossId !== item.ossId);
      await updatedFormDataFun();
    } else {
      ElMessage.error("删除失败");
    }
  }

  function uploadDialogOPen(item: UploadConfig) {
    uploadDialogData.visible = true;
    uploadDialogData.currentItem = item;
  }

  function uploadFunc(item: UploadConfig) {
    uploadDialogData.currentItem = item;
    handleFileSelect();
  }

  function handleFileSelect() {
    if (!uploadDialogData.currentItem) {
      console.error("上传配置信息缺失");
      return;
    }

    const input = document.createElement("input");
    input.type = "file";
    input.multiple = (uploadDialogData.currentItem.limit || 0) > 1;
    input.accept = uploadDialogData.currentItem.accept || "*/*";
    input.onchange = async (event) => {
      const target = event.target as HTMLInputElement | null;
      const files = target?.files;
      if (files && uploadDialogData.currentItem) {
        const selectedFiles = Array.from(files);
        const currentFiles =
          localFormData.value[uploadDialogData.currentItem.bizType] || [];
        const limit = uploadDialogData.currentItem.limit || 99;
        const remainingSlots = limit - currentFiles.length;

        if (remainingSlots <= 0) {
          ElMessage.error(`最多只能上传${limit}个文件`);
          return;
        }

        const filesToAdd = selectedFiles.slice(0, remainingSlots);

        if (selectedFiles.length > remainingSlots) {
          ElMessage.warning(
            `已选择${selectedFiles.length}个文件，但只能添加${remainingSlots}个，已自动截取前${remainingSlots}个文件`
          );
        }

        const invalidFiles = filesToAdd.filter((file) => {
          const maxSize =
            uploadDialogData.currentItem?.maxSize || 30 * 1024 * 1024;
          if (file.size > maxSize) {
            ElMessage.error(
              `文件 ${file.name} 超过大小限制 ${(maxSize / 1024 / 1024).toFixed(
                1
              )}MB`
            );
            return true;
          }
          return false;
        });

        if (invalidFiles.length === filesToAdd.length) {
          return;
        }

        const validFiles = filesToAdd.filter(
          (file) => !invalidFiles.includes(file)
        );

        const newFiles = validFiles.map((file) => ({
          name: file.name,
          originalName: file.name,
          ossId: `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
          status: "ready" as const,
          raw: file,
          bizType: uploadDialogData.currentItem!.bizType,
          size:
            file.size / 1024 / 1024 > 1
              ? (file.size / 1024 / 1024).toFixed(2) + " MB"
              : (file.size / 1024).toFixed(2) + " KB",
          type: file.type,
          url: URL.createObjectURL(file),
        }));

        if (uploadDialogData.currentItem.compress) {
          for (const task of validFiles) {
            if (task.type.startsWith("image/")) {
              try {
                const image = new Image();
                image.src = URL.createObjectURL(task);
                await new Promise((resolve, reject) => {
                  image.onload = () => resolve(true);
                  image.onerror = () => reject(new Error("图片加载失败"));
                });
                const compressedBlob = compressUpload(image, task);
                const compressedFile = new File([compressedBlob], task.name, {
                  type: task.type,
                  lastModified: task.lastModified,
                });

                const finalFile =
                  compressedFile.size >= task.size ? task : compressedFile;

                const index = newFiles.findIndex(
                  (f) =>
                    f.originalName === task.name &&
                    f.size ===
                      (task.size / 1024 / 1024 > 1
                        ? (task.size / 1024 / 1024).toFixed(2) + " MB"
                        : (task.size / 1024).toFixed(2) + " KB")
                );
                if (index !== -1) {
                  newFiles[index].raw = finalFile;
                  newFiles[index].size =
                    finalFile.size / 1024 / 1024 > 1
                      ? (finalFile.size / 1024 / 1024).toFixed(2) + " MB"
                      : (finalFile.size / 1024).toFixed(2) + " KB";
                  URL.revokeObjectURL(newFiles[index].url);
                  newFiles[index].url = URL.createObjectURL(finalFile);
                }
                URL.revokeObjectURL(image.src);
              } catch (error) {
                console.error("压缩失败:", error);
              }
            }
          }
        }

        if (!pendingUploads.value[uploadDialogData.currentItem.bizType]) {
          pendingUploads.value[uploadDialogData.currentItem.bizType] = [];
        }

        pendingUploads.value[uploadDialogData.currentItem.bizType].push(
          ...newFiles
        );
      }
    };
    input.click();
  }

  const allFilesList = computed(() => {
    const allFiles: Record<string, FileItem[]> = {};

    const collectUnique = (
      files: FileItem[] | undefined,
      merged: FileItem[],
      seen: Set<string>
    ) => {
      if (!Array.isArray(files)) return;
      files.forEach((file) => {
        if (!file) return;
        const identity =
          file.ossId ??
          file.url ??
          file.name ??
          JSON.stringify({ name: file?.name, size: file?.size });
        const key = String(identity);
        if (seen.has(key)) return;
        seen.add(key);
        merged.push(file);
      });
    };

    props.item.uploadConfigList?.forEach((item) => {
      const bizType = item.bizType;
      const merged: FileItem[] = [];
      const seen = new Set<string>();

      collectUnique(localFormData.value[bizType], merged, seen);
      collectUnique(pendingUploads.value[bizType], merged, seen);

      allFiles[bizType] = merged;
    });

    return allFiles;
  });

  function confirm() {
    uploadDialogData.visible = false;
  }

  function closeDialog() {
    // reserved for future logic
  }

  return {
    formRef,
    formItemSize,
    formRules,
    localFormData,
    pendingUploads,
    uploadDialogData,
    allFilesList,
    uploadFunc,
    uploadDialogOPen,
    handleFileSelect,
    handleDownload,
    handleRemove,
    confirm,
    validate,
    setFileList,
    startUploadTask,
    closeDialog,
  };
}
