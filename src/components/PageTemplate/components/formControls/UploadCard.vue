<!--
 * @Date: 2025-10-24 16:05:26
 * @LastEditTime: 2025-12-11 14:18:54
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/UploadCard.vue
 * @Description: 上传卡片
-->
<script lang="ts" setup name="upload">
import {
  ElMessage,
  ElMessageBox,
  ElForm,
  ElFormItem,
  ElRow,
  ElCol,
  ElButton,
  ElUpload,
  ElIcon,
} from "element-plus";
import { ref, inject, computed, reactive } from "vue";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";
import { usePageTemplateConfig } from "@/components/PageTemplate/config";
import { defaultOssApi } from "@/shared/utils/oss";
import { checkRes } from "@/shared/utils/checkRes";

import type { UploadUserFile } from "element-plus";

type UploadFileItem = UploadUserFile & {
  bizType?: string;
  ossId?: string | number;
  originalName?: string;
  raw?: File;
  [key: string]: any;
};

type UploadTask = () => Promise<any>;

const IMAGE_SIZE_LIMIT_MB = 10;

// 确保目标对象中存在指定业务类型的文件数组
function ensureBizTypeList(
  target: Record<string, UploadFileItem[]>,
  bizType: string
) {
  if (!target[bizType]) {
    target[bizType] = [];
  }
  return target[bizType];
}

// 根据字符串种子生成稳定的数字 uid
function calcUidFromSeed(seed: string) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) + 1;
}

// 生成文件 uid，优先沿用已有数据
function resolveFileUid(file: UploadFileItem, bizType: string, index: number) {
  if (typeof file.uid === "number" && !Number.isNaN(file.uid)) {
    return file.uid;
  }
  if (file.ossId) {
    return calcUidFromSeed(String(file.ossId));
  }
  if (file.url) {
    return calcUidFromSeed(`${bizType}_${file.url}`);
  }
  if (file.name) {
    return calcUidFromSeed(`${bizType}_${file.name}_${index}`);
  }
  return calcUidFromSeed(`${bizType}_${index}`);
}

// 规范化文件标识，补全必要字段后返回浅拷贝
function normalizeFileForStore(
  file: UploadFileItem,
  bizType: string,
  index: number
) {
  const normalizedUid = resolveFileUid(file, bizType, index);
  const normalizedName = file.originalName || file.name || "未命名文件";

  return {
    ...file,
    bizType,
    uid: normalizedUid,
    name: normalizedName,
  };
}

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
const formRef = ref(); // 表单ref
const uploadRef = ref<Record<string, any>>({}); // 上传组件ref
// 记录或移除具体业务类型对应的上传实例
function setUploadRef(el: any, bizType: string) {
  if (el) {
    uploadRef.value[bizType] = el;
  } else {
    delete uploadRef.value[bizType];
  }
}
const formItemSize = useInjectedFormItemSize("");
const localFormData = ref<Record<string, UploadFileItem[]>>({});
// 根据配置动态拼装表单校验规则
const formRules = computed(() => {
  const rules: Record<string, any[]> = {};
  props.item.uploadConfigList.forEach((item: any) => {
    if (item.required) {
      rules[item.bizType] = [
        { required: true, message: `请上传${item.label}`, trigger: "blur" },
      ];
    }
  });
  return rules;
});

const props = withDefaults(
  defineProps<{
    labelWidth: string;
    modelValue?: Record<string, any>;
    item: any;
    labelPosition?: "top" | "left" | "right";
  }>(),
  {
    modelValue: () => ({}),
  }
);

// 浏览器端压缩图片后返回新的 Blob
function compressUpload(image: HTMLImageElement, file: File) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const { width, height } = image;
  const scale = 1; // 目前保留原始尺寸，逻辑保持一致
  canvas.width = width * scale;
  canvas.height = height * scale;
  // 清除画布背景
  ctx?.clearRect(0, 0, canvas.width, canvas.height);

  // 绘制图像
  ctx?.drawImage(image, 0, 0, canvas.width, canvas.height);

  // 进行压缩
  const compressData = canvas.toDataURL(file.type || "image/jpeg", 7);

  // 压缩后调用方法进行base64转Blob
  return dataURItoBlob(compressData);
}

// base64 转 Blob 对象
function dataURItoBlob(dataURI: string) {
  const byteString = atob(dataURI.split(",")[1]);
  const mimeString = dataURI.split(",")[0].split(":")[1].split(";")[0];
  const ia = new Uint8Array(byteString.length);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ia], { type: mimeString });
}

// 上传前校验与可选图片压缩
function beforeUpload(item: any) {
  return (file: File): Promise<File> | boolean => {
    const fileType = file.type;
    // 图片类型
    if (fileType.startsWith("image/")) {
      const isLt10M = file.size / 1024 / 1024 < IMAGE_SIZE_LIMIT_MB;
      if (!isLt10M) {
        ElMessage.error("上传图片大小不能超过 10MB!");
        return false;
      }
      if (!item.compress) return true;
      return new Promise<File>((resolve, reject) => {
        const originalUid = (file as any).uid;
        const image = new Image();
        image.src = URL.createObjectURL(file);
        image.onload = () => {
          try {
            const compressedBlob = compressUpload(image, file);
            URL.revokeObjectURL(image.src);
            const compressedFile = new File([compressedBlob], file.name, {
              type: file.type,
              lastModified: file.lastModified,
            });
            (compressedFile as any).uid = originalUid;
            resolve(compressedFile);
          } catch (error) {
            console.error("压缩失败:", error);
            reject(error);
          }
        };
        image.onerror = () => {
          URL.revokeObjectURL(image.src);
          ElMessage.error("图片加载失败，无法压缩!");
          reject(new Error("图片加载失败"));
        };
      });
    }
    return true;
  };
}

// 自定义上传逻辑：调用后端 OSS 接口并维护本地状态
function customUpload(item: any) {
  return async ({
    file,
    onProgress,
    onSuccess,
    onError,
  }: {
    file: any;
    onProgress: any;
    onSuccess: any;
    onError: any;
  }) => {
    try {
      const formData = new FormData();

      formData.append("files", file);
      formData.append("bizType", item.bizType); // 业务类型

      // 如果有额外的data参数，也添加到FormData中
      if (item.data) {
        Object.keys(item.data).forEach((key) => {
          formData.append(key, item.data[key]);
        });
      }
      const response = await uploadOSS(formData);
      onSuccess(response, file);
      const bizFileList = ensureBizTypeList(localFormData.value, item.bizType);
      const responseData = (response as any).data || response;
      const firstFile = Array.isArray(responseData)
        ? responseData[0]
        : responseData;
      bizFileList.push({
        name: file.name,
        url: firstFile?.url || "",
        uid: file.uid,
        status: "success",
        ...firstFile,
      });
    } catch (error) {
      console.error("上传失败:", error);
      onError(error, file);
      ElMessage.error(`上传失败: ${error}`);
    }
  };
}

// 表单验证：收集待上传文件并返回校验结果
async function validate() {
  try {
    console.log("localFormData", localFormData.value);
    await formRef.value.validate();

    // 验证通过，开始生成上传文件任务列表 等待开始上传文件
    const uploadRequestArray: UploadTask[] = [];
    Object.keys(localFormData.value).forEach((bizType) => {
      if (
        localFormData.value[bizType].length > 0 &&
        localFormData.value[bizType].filter((item) => !item.ossId).length
      ) {
        const formData = new FormData();
        formData.append("bizType", bizType);
        const filesToUpload = localFormData.value[bizType].filter(
          (item) => !item.ossId
        );

        console.log("filesToUpload", filesToUpload);

        if (filesToUpload.length === 0) {
          return;
        }
        filesToUpload.forEach((file) => {
          if (file.raw) {
            formData.append(`files`, file.raw);
          }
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

// 上传文件任务列表
let uploadTaskList: UploadTask[] = [];
// 开始执行上传任务队列
async function startUploadTask() {
  if (uploadTaskList.length === 0) {
    return;
  }
  try {
    const uploadResponses = await Promise.all(
      uploadTaskList.map((task) => task())
    );
    uploadResponses.forEach(({ bizType, response }) => {
      const bizFileList = ensureBizTypeList(localFormData.value, bizType);
      const persistedFiles = bizFileList.filter((file) => file.ossId);
      const pendingFiles = bizFileList.filter((file) => !file.ossId);

      const normalizedNewFiles = (response.data || []).map(
        (file: any, index: number) => {
          const pendingFile = pendingFiles[index];
          const mergedFile: UploadFileItem = {
            ...(pendingFile || {}),
            ...(file as UploadFileItem),
            bizType,
            name:
              file?.name ??
              pendingFile?.name ??
              pendingFile?.originalName ??
              file?.originalName,
            originalName:
              file?.originalName ??
              pendingFile?.originalName ??
              pendingFile?.name ??
              file?.name,
          };
          return normalizeFileForStore(
            mergedFile,
            bizType,
            persistedFiles.length + index
          );
        }
      );

      bizFileList.splice(
        0,
        bizFileList.length,
        ...persistedFiles,
        ...normalizedNewFiles
      );
    });
    // pendingUploads.value = {};
  } catch (error) {
    console.error("上传文件失败:", error);
    ElMessage.error("上传文件失败，请重试");
  } finally {
    // 清空待上传任务列表
    uploadTaskList = [];
    console.log("上传文件任务完成", localFormData.value);
  }
}

// 初始化或追加文件列表（避免重复并补全标识）
function setFileList(fileList: UploadFileItem[]) {
  const newFormData: Record<string, UploadFileItem[]> = {};

  if (!fileList || fileList.length === 0) {
    // 如果没有文件，只清空相关的业务类型数据
    props.item.uploadConfigList?.forEach((config: any) => {
      newFormData[config.bizType] = [];
    });
  } else {
    // 先保留现有数据结构
    Object.keys(localFormData.value).forEach((key) => {
      const originList = localFormData.value[key] || [];
      newFormData[key] = originList.map((originFile, originIndex) =>
        normalizeFileForStore(
          originFile,
          originFile.bizType || key,
          originIndex
        )
      );
    });

    fileList.forEach((file, index) => {
      const bizType = file.bizType;
      if (!bizType) return;

      const bizFileList = ensureBizTypeList(newFormData, bizType);
      const normalizedFile = normalizeFileForStore(file, bizType, index);

      const hasOssId = Boolean(normalizedFile.ossId);
      // 仅在存在明确标识时去重，避免 undefined 被误判为重复
      const isExist = bizFileList.some((f) => {
        if (hasOssId && f.ossId) return f.ossId === normalizedFile.ossId;
        return f.uid === normalizedFile.uid;
      });

      if (!isExist) {
        bizFileList.push(normalizedFile);
      }
    });
  }
  localFormData.value = newFormData;
}

// 下载文件：在当前业务类型中定位 URL
function handleDownload(file: UploadFileItem, index: number, item: any) {
  const url = localFormData.value[item.bizType]?.find(
    (item) => item.uid === file.uid
  )?.url;
  if (url) {
    window.open(url, "_blank");
  } else {
    ElMessage.error("文件URL不存在，无法下载");
  }
}
// 移除文件：同步组件状态与 OSS 删除
async function handleRemove(file: UploadFileItem, index: number, item: any) {
  const confim = await ElMessageBox.confirm("确定要删除该文件吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).catch(() => false);
  if (!confim) {
    return;
  }

  const uploadInstance = uploadRef.value[item.bizType];
  if (!uploadInstance) {
    console.error(`未找到bizType上传组件 ${item.bizType}`);
    ElMessage.error("上传组件未找到");
    return;
  }

  try {
    uploadInstance.handleRemove(file);

    // 同步移除本地表单数据
    const bizFileList = localFormData.value[item.bizType];
    if (Array.isArray(bizFileList)) {
      const targetIndex = bizFileList.findIndex(
        (bizFile) => bizFile.uid === file.uid
      );
      if (targetIndex !== -1) {
        bizFileList.splice(targetIndex, 1);
      }
    }

    // 如果文件已上传到服务器，需要删除 OSS 上的文件
    if (file.ossId) {
      const res = await deleteOSS(file.ossId);
      if (checkRes(res, { logger: console })) {
        ElMessage.success("删除成功");
        // 删除成功后保存一次更改 避免直接退出后数据未保存
        await updatedFormDataFun();
      } else {
        ElMessage.error("删除失败");
      }
    }
  } catch (error) {
    console.error("删除文件失败:", error);
    ElMessage.error("删除文件失败");
  }
}

// 删除文件前的处理（保留原逻辑，默认允许）
function beforeRemove(item: any) {
  return async (file: UploadFileItem, fileList: UploadFileItem[]) => {
    // // 如果文件还在上传中，不允许删除
    // if (file.status === 'uploading') {
    //   ElMessage.warning('文件正在上传中，请稍后再试');
    //   return false;
    // }

    // // 如果文件已上传成功，询问用户是否确认删除
    // if (file.status === 'success' && file.ossId) {
    //   try {
    //     await ElMessageBox.confirm('确定要删除该文件吗？', '提示', {
    //       confirmButtonText: '确定',
    //       cancelButtonText: '取消',
    //       type: 'warning'
    //     });
    //     return true;
    //   } catch {
    //     return false;
    //   }
    // }
    return true;
  };
}

// 上传列表发生变化时更新本地缓存
function onChange(file: UploadFileItem, fileList: UploadFileItem[], item: any) {
  localFormData.value[item.bizType] = fileList;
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
  // 开始上传任务
  startUploadTask,
});
</script>

<template>
  <el-form
    ref="formRef"
    :model="localFormData"
    :rules="formRules"
    :label-width="props.labelWidth"
    style="width: 100%; padding: 0 20px"
    :validate-on-rule-change="false"
    :label-position="labelPosition || 'right'"
    :size="formItemSize"
  >
    <el-row :gutter="40">
      <template
        v-for="(item, index) in props.item.uploadConfigList"
        :key="index"
      >
        <el-col :span="item.span || 12">
          <el-form-item
            :label="item.label"
            :prop="item.bizType"
            :required="item.required"
          >
            <el-upload
              :ref="(el) => setUploadRef(el, item.bizType)"
              class="w-full"
              drag
              :multiple="item.multiple || true"
              :data="item.data"
              :accept="item.accept"
              :onPreview="item.onPreview"
              :onRemove="item.onRemove"
              :onSuccess="item.onSuccess"
              :onError="item.onError"
              :onProgress="item.onProgress"
              :onChange="(file: any, fileList: any) => onChange(file, fileList, item)"
              :onExceed="item.onExceed"
              :beforeUpload="beforeUpload(item)"
              :beforeRemove="beforeRemove(item)"
              :file-list="localFormData[item.bizType]"
              :autoUpload="false"
              :disabled="item.disabled"
              :limit="item.limit"
              :list-type="item.listType || 'text'"
              :http-request="customUpload(item)"
            >
              <el-icon class="el-icon--upload"><upload-filled /></el-icon>
              <div class="el-upload__text">
                将文件拖放到此处或<em>点击上传</em>
              </div>
              <div class="el-upload__tip">支持上传{{ item.accept }}文件</div>

              <template #file="{ file, index: fileIndex }">
                <div class="flex items-center justify-between w-full px-2">
                  <div>{{ file.name }}</div>
                  <div>
                    <el-button
                      size="small"
                      type="primary"
                      link
                      @click="
                        handleDownload(
                          file as UploadFileItem,
                          fileIndex as number,
                          item
                        )
                      "
                      >下载</el-button
                    >
                    <el-button
                      size="small"
                      type="danger"
                      link
                      @click="
                        handleRemove(
                          file as UploadFileItem,
                          fileIndex as number,
                          item
                        )
                      "
                      >移除</el-button
                    >
                  </div>
                </div>
              </template>
            </el-upload>
          </el-form-item>
        </el-col>
      </template>
    </el-row>
  </el-form>
</template>

<style scoped></style>
