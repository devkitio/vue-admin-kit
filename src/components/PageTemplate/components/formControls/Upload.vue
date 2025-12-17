<!--
 * @Date: 2025-10-21 10:54:03
 * @LastEditTime: 2025-12-10 14:33:24
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/Upload.vue
 * @Description: 上传组件
-->
<script lang="ts" setup name="upload">
import { View, Upload, InfoFilled } from "@element-plus/icons-vue";
import {
  ElMessage,
  ElMessageBox,
  ElForm,
  ElFormItem,
  ElRow,
  ElCol,
  ElButton,
  ElDialog,
  ElTable,
  ElTableColumn,
  ElIcon,
} from "element-plus";
import { ref, inject, computed, reactive } from "vue";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";
import { usePageTemplateConfig } from "@/components/PageTemplate/config";
import { defaultOssApi } from "@/shared/utils/oss";
import { checkRes } from "@/shared/utils/checkRes";

const pageTemplateConfig = usePageTemplateConfig();
const uploadOSS = inject(
  "uploadOSS",
  pageTemplateConfig.dependencies.oss?.uploadOSS || defaultOssApi.uploadOSS
);
const deleteOSS = inject(
  "deleteOSS",
  pageTemplateConfig.dependencies.oss?.deleteOSS || defaultOssApi.deleteOSS
);

const formItemSize = useInjectedFormItemSize("");
const formRef = ref();
const localFormData = ref<Record<string, FileItem[]>>({});
const formRules = computed(() => {
  const rules: Record<string, any[]> = {};
  props.item.uploadConfigList.forEach((item) => {
    if (item.required) {
      rules[item.bizType] = [
        { required: true, message: `请上传${item.label}`, trigger: "blur" },
      ];
    }
  });
  return rules;
});
const updatedFormDataFun = inject("updatedFormDataFun", () => {});

// 定义文件项类型
type FileItem = {
  name: string;
  originalName: string;
  ossId: string;
  status: "ready" | "pending" | "success";
  raw: File;
  bizType: string;
  size: string;
  type: string;
  url: string;
};

// 定义上传配置类型
type UploadConfig = {
  bizType: string;
  label: string;
  required?: boolean;
  limit?: number;
  accept?: string;
  compress?: boolean;
  maxSize?: number;
  span?: number;
};

const props = withDefaults(
  defineProps<{
    labelWidth: string;
    modelValue?: Record<string, FileItem[]>;
    item: {
      uploadConfigList: UploadConfig[];
    };
    labelPosition?: "top" | "left" | "right";
  }>(),
  {
    modelValue: () => ({}),
    labelPosition: "right",
  }
);

function compressUpload(image: HTMLImageElement, file: File): Blob {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const { width, height } = image;
  const scale = 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  // 清除画布背景
  ctx?.clearRect(0, 0, canvas.width, canvas.height);

  // 绘制图像
  ctx?.drawImage(image, 0, 0, canvas.width, canvas.height);

  // 进行压缩
  const compressData = canvas.toDataURL(file.type || "image/jpeg", 0.7);

  // 压缩后调用方法进行base64转Blob
  return dataURItoBlob(compressData);
}

// base64转Blob对象
function dataURItoBlob(dataURI: string): Blob {
  const byteString = atob(dataURI.split(",")[1]);
  const mimeString = dataURI.split(",")[0].split(":")[1].split(";")[0];
  const ia = new Uint8Array(byteString.length);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ia], { type: mimeString });
}

//上传文件任务列表
let uploadTaskList: Array<() => Promise<any>> = [];
//开始上传文件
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
    // 清空待上传任务列表
    uploadTaskList = [];
  }
}

// 表单验证
async function validate() {
  // 将缓存的待上传文件添加到表单数据中;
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

    // 验证通过，开始生成上传文件任务列表 等待开始上传文件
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
          formData.append(`files`, file.raw);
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
  } catch (error) {
    //清空表单数据中的缓存文件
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
      for (const key in error) {
        if (
          Array.isArray((error as Record<string, any>)[key]) &&
          (error as Record<string, any>)[key].length > 0
        ) {
          (error as Record<string, any>)[key].forEach((err: any) => {
            errArray.push(err.message);
          });
        }
      }
      if (errArray.length > 0) {
        ElMessage.warning(errArray.join(", "));
      }
    }
    return false;
  }
}

//设置文件信息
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

  // 清空待上传缓存，避免编辑后再新增仍然显示旧的临时文件
  pendingUploads.value = {};
}

// 下载文件
function handleDownload(item: FileItem) {
  const ossId = item.ossId;
  const currentBizType = uploadDialogData.currentItem?.bizType;

  if (
    pendingUploads.value &&
    currentBizType &&
    pendingUploads.value[currentBizType]
  ) {
    const paddingUploadIndex = pendingUploads.value[currentBizType].findIndex(
      (f) => f.ossId === ossId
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

  const url = localFormData.value[item.bizType]?.find(
    (f) => f.ossId === ossId
  )?.url;
  if (url) {
    window.open(url, "_blank");
  } else {
    ElMessage.error("文件URL不存在，无法下载");
  }
}
// 移除文件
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
  const ossId = item.ossId;

  const currentBizType = uploadDialogData.currentItem?.bizType;
  if (
    pendingUploads.value &&
    currentBizType &&
    pendingUploads.value[currentBizType]
  ) {
    const paddingUploadIndex = pendingUploads.value[currentBizType].findIndex(
      (f) => f.ossId === ossId
    );
    if (paddingUploadIndex !== -1) {
      // 如果在待上传列表中，直接移除
      pendingUploads.value[currentBizType].splice(paddingUploadIndex, 1);
      return;
    }
  }

  // 否则调用删除接口
  const res = await deleteOSS(ossId);
  if (checkRes(res, { logger: console })) {
    ElMessage.success("删除成功");
    localFormData.value[item.bizType] = localFormData.value[
      item.bizType
    ]?.filter((f) => f.ossId !== ossId);
    // 删除成功后保存一次更改 避免直接退出后数据未保存
    await updatedFormDataFun();
  } else {
    ElMessage.error("删除失败");
    return;
  }
}

const uploadDialogData = reactive<{
  visible: boolean;
  title: string;
  currentItem: UploadConfig | null;
}>({
  visible: false,
  title: "文件列表",
  currentItem: null,
});

// 打开上传弹窗
function uploadDialogOPen(item: UploadConfig) {
  uploadDialogData.visible = true;
  uploadDialogData.currentItem = item;
}

//待上传文件列表
const pendingUploads = ref<Record<string, FileItem[]>>({});

function uploadFunc(item: UploadConfig) {
  uploadDialogData.currentItem = item;
  handleFileSelect();
}

//点击选择文件
function handleFileSelect() {
  if (!uploadDialogData.currentItem) {
    console.error("上传配置信息缺失");
    return;
  }

  const input = document.createElement("input");
  input.type = "file";
  input.multiple = (uploadDialogData.currentItem.limit ?? 1) > 1;
  input.accept = uploadDialogData.currentItem.accept || "*/*";
  input.onchange = async (event) => {
    const target = event.target as HTMLInputElement;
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

      // 只取允许数量的文件
      const filesToAdd = selectedFiles.slice(0, remainingSlots);

      if (selectedFiles.length > remainingSlots) {
        ElMessage.warning(
          `已选择${selectedFiles.length}个文件，但只能添加${remainingSlots}个，已自动截取前${remainingSlots}个文件`
        );
      }

      // 增加文件验证
      const invalidFiles = filesToAdd.filter((file) => {
        const maxSize =
          uploadDialogData.currentItem?.maxSize || 30 * 1024 * 1024; // 默认30MB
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
        return; // 所有文件都无效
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

      // 是否需要压缩
      if (uploadDialogData.currentItem?.compress) {
        for (const task of validFiles) {
          console.log("压缩前文件大小", task.name, task.size / 1024, "KB");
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
              console.log(
                "压缩后文件大小",
                task.name,
                compressedFile.size / 1024,
                "KB"
              );

              // 如果压缩后反而变大，使用原文件
              const finalFile =
                compressedFile.size >= task.size ? task : compressedFile;

              if (finalFile === task) {
                console.log(`${task.name} 压缩无效果，使用原文件`);
              } else {
                console.log(
                  `${task.name} 压缩成功，减小了 ${(
                    (task.size - finalFile.size) /
                    1024
                  ).toFixed(2)} KB`
                );
              }

              // 更新对应的 newFiles 项目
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
                // 清理旧的URL，创建新的URL
                URL.revokeObjectURL(newFiles[index].url);
                newFiles[index].url = URL.createObjectURL(finalFile);
              }
              URL.revokeObjectURL(image.src);
            } catch (error) {
              console.error("压缩失败:", error);
              // ElMessage.error(`文件 ${task.name} 压缩失败，将使用原文件`);
            }
          } else {
            console.log(`文件 ${task.name} 不是图片类型，跳过压缩`);
          }
        }
        // ElMessage.success('文件处理完成');
      }

      const currentBizType = uploadDialogData.currentItem!.bizType;
      if (!pendingUploads.value[currentBizType]) {
        pendingUploads.value[currentBizType] = [];
      }

      pendingUploads.value[currentBizType].push(...newFiles);
      // uploadDialogData.visible = true;
    }
  };
  input.click();
}

// 计算所有文件列表，包括已上传和待上传的，且去重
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

function closeDialog() {
  //   uploadDialogData.currentItem = null;
}

//确定
function confirm() {
  uploadDialogData.visible = false;
}

defineExpose({
  // 表单验证
  validate,
  // 重置表单
  resetFields: () => {
    formRef.value.resetFields();
  },
  // 获取表单数据
  localFormData,
  // props,
  item: props.item,
  // 设置文件列表
  setFileList,
  //验证完成后 开始上传文件
  startUploadTask,
});
</script>

<template>
  <div w-full>
    <el-form
      ref="formRef"
      :model="localFormData"
      :rules="formRules"
      :label-width="props.labelWidth"
      style="width: 100%"
      :validate-on-rule-change="false"
      :label-position="labelPosition || 'right'"
      :size="formItemSize"
    >
      <el-row :gutter="40">
        <template
          v-for="(item, _index) in props.item.uploadConfigList"
          :key="_index"
        >
          <el-col :span="item.span || 12">
            <el-form-item
              :label="item.label"
              :prop="item.bizType"
              :required="item.required"
            >
              <el-button
                type="primary"
                :icon="Upload"
                @click="uploadFunc(item)"
                :size="formItemSize"
              >
                上传
              </el-button>
              <el-button
                type="default"
                :icon="View"
                @click="uploadDialogOPen(item)"
                :size="formItemSize"
              >
                <div class="ml-1 text-3">
                  查看文件
                  {{ allFilesList[item?.bizType]?.length }}
                </div>
              </el-button>
            </el-form-item>
          </el-col>
        </template>
      </el-row>
    </el-form>

    <!-- 点击上传 按钮弹窗 -->
    <el-dialog
      v-model="uploadDialogData.visible"
      :title="uploadDialogData.title"
      @close="closeDialog"
    >
      <div flex items-center justify-between mb-4>
        <view>
          <el-icon top="0.3"><InfoFilled /></el-icon>
          <view>
            支持上传{{ uploadDialogData.currentItem?.accept }}格式文件上传
            <span v-if="uploadDialogData.currentItem?.limit"
              >最多可上传{{ uploadDialogData.currentItem?.limit }}个文件</span
            >
          </view>
        </view>
        <el-button
          type="primary"
          @click="handleFileSelect"
          :size="formItemSize"
        >
          选择文件
        </el-button>
      </div>

      <el-table
        :data="allFilesList[uploadDialogData.currentItem?.bizType || '']"
        style="width: 100%"
      >
        <el-table-column
          prop="preview"
          label="缩略图"
          width="180"
          align="center"
        >
          <template #default="{ row }">
            <img
              v-if="
                ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp'].some((ext) =>
                  String(row?.name || '')
                    .toLowerCase()
                    .endsWith(ext)
                )
              "
              :src="row.url"
              alt="图片预览"
              style="width: 100px; height: auto"
            />
            <div v-else></div>
            <!-- {{ row }} -->
          </template>
        </el-table-column>
        <el-table-column prop="name" label="文件名" align="center" />
        <el-table-column prop="size" label="文件大小" align="center" />
        <!-- <el-table-column prop="type" label="文件类型" /> -->
        <el-table-column prop="action" label="操作" align="center">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              @click="handleDownload(row)"
              :size="formItemSize"
              >下载</el-button
            >
            <el-button
              link
              type="danger"
              @click="handleRemove(row)"
              :size="formItemSize"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <!-- <el-button @click="cancel">取消</el-button> -->
          <!-- <el-button :disabled="pendingUploads.length == 0">开始上传</el-button> -->
          <el-button
            :size="formItemSize"
            type="primary"
            :disabled="
              !uploadDialogData.currentItem?.bizType ||
              !pendingUploads[uploadDialogData.currentItem?.bizType || ''] ||
              (pendingUploads[uploadDialogData.currentItem?.bizType || ''] &&
                pendingUploads[uploadDialogData.currentItem?.bizType || '']
                  .length == 0)
            "
            @click="confirm"
          >
            确认选择
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.el-row {
  margin: 0 !important;
}
</style>
