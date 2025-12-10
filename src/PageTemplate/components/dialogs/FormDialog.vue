<!--
 * @Date: 2025-10-17 14:56:56
 * @LastEditTime: 2025-12-10 10:22:49
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/dialogs/FormDialog.vue
 * @Description: 表单弹窗组件
-->
<template>
  <DrawerComponent
    v-model="visible"
    :handleClose="handleClose"
    :title="title"
    :formOptions="formOptions"
  >
    <div v-loading="loading" v-if="loading" h-full></div>
    <div v-else element-loading-text="加载中..." style="min-height: 500px">
      <slot
        name="form"
        :formData="localFormData"
        :formRules="formRules"
        :isEdit="isEdit"
      >
        <!-- 数据驱动表单 -->
        <template v-if="resolvedFormConfig.length">
          <el-form
            ref="formRef"
            :model="localFormData"
            :rules="formRules"
            :label-width="formatWidth(formOptions?.labelWidth || '120px')"
            :validate-on-rule-change="false"
            :scroll-to-error="true"
            :label-position="formOptions?.labelPosition || 'right'"
            :size="formItemSize"
          >
            <!-- 竖向排列 -->
            <template v-if="formOptions?.direction === 'vertical'">
              <VerticalFormDialog
                :resolvedFormConfig="resolvedFormConfig"
                :labelWidth="formatWidth(formOptions?.labelWidth || '120px')"
                :labelPosition="formOptions?.labelPosition"
                :columns="formOptions?.columns || 1"
                :getComponent="getComponent"
                :getComponentProps="getComponentProps"
                :getComponentEvents="getComponentEvents"
                :handleGetLocalData="handleGetLocalData"
                :registerUploadRef="registerUploadRef"
                :clearUploadRefs="clearUploadRefs"
              />
            </template>

            <!-- 默认横向排列 -->
            <template v-else>
              <HorizontalFormDialog
                :resolvedFormConfig="resolvedFormConfig"
                :labelWidth="formatWidth(formOptions?.labelWidth || '120px')"
                :labelPosition="formOptions?.labelPosition"
                :getComponent="getComponent"
                :getComponentProps="getComponentProps"
                :getComponentEvents="getComponentEvents"
                :handleGetLocalData="handleGetLocalData"
                :registerUploadRef="registerUploadRef"
                :clearUploadRefs="clearUploadRefs"
              />
            </template>
            <!-- 竖向排列 -->
          </el-form>
        </template>
      </slot>
    </div>
    <template #footer v-if="!loading">
      <div
        style="text-align: right; padding: 16px; border-top: 1px solid #e4e7ed"
      >
        <el-button :size="formItemSize" @click="visible = false"
          >取消</el-button
        >
        <el-button
          type="primary"
          @click="handleSubmit"
          :loading="submitLoading"
          :size="formItemSize"
        >
          {{ isEdit ? "更新" : "新增" }}
        </el-button>
      </div>
    </template>
  </DrawerComponent>
</template>

<script lang="ts" setup>
import { ref, computed, watch, useSlots, inject, nextTick, provide } from "vue";
import {
  ElMessage,
  ElForm,
  ElFormItem,
  ElButton,
  ElLoading,
} from "element-plus";

// 注册 v-loading 指令
const vLoading = ElLoading.directive;
import type { FormInstance } from "element-plus";
import { FormDialogConfigItem } from "../../types/index";
import { getComponent } from "../../utils/componentMap";
import type { pageDataType } from "@/Table/types";
import type { ConfigOptions } from "@/shared/hooks/usePage";
import DrawerComponent from "./Drawer.vue";
import { useUploadSync } from "../../hooks/useUploadSync";
import {
  formatWidth,
  getPlaceholder,
  createComponentBindings,
  createSlotContentChecker,
} from "../../utils/formDialogHelpers";
import HorizontalFormDialog from "../../layout/FormDialog/horizontal/index.vue";
import VerticalFormDialog from "../../layout/FormDialog/vertical/index.vue";

const props = defineProps<{
  modelValue: boolean;
  title: string;
  formData: Record<string, any>;
  formConfig?: FormDialogConfigItem[];
  formOptions?: ConfigOptions;
  isEdit: boolean;
  submitLoading?: boolean;
  loading?: boolean;
  formItemSize?: "small" | "default" | "large";
}>();

/**
 * Emits 事件说明
 * update:modelValue - 用于更新弹窗的显隐状态
 * close - 关闭弹窗时触发
 * submit - 提交表单时触发，传递 formData, isEdit, 回调函数
 * update:submitLoading - 用于更新提交状态
 * update:formData - 用于更新表单数据
 * submitDataSuccess - 表单数据提交成功后触发
 */
const emit = defineEmits([
  "update:modelValue",
  "close",
  "submit",
  "update:submitLoading",
  "update:formData",
  "submitDataSuccess",
]);

const formRef = ref<FormInstance>();
// 收集上传组件实例的引用数组
const uploadRef = ref<any[]>([]);
const slots = useSlots();
const pageData = inject<pageDataType>("pageData", {} as pageDataType);

// 弹窗显隐
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

// 提交状态
const submitLoading = computed({
  get: () => props.submitLoading || false,
  set: (value) => emit("update:submitLoading", value),
});

// 是否编辑
const isEdit = computed(() => props.isEdit);

//组件内部的表单数据
const localFormData = computed({
  get() {
    return props.formData;
  },
  set(value) {
    emit("update:formData", value);
  },
});

// 解析表单项显示条件
const resolveFormItemVisibility = (item: FormDialogConfigItem) => {
  if (typeof item.show === "boolean") {
    return item.show;
  }

  if (typeof item.show === "function") {
    try {
      return item.show({
        pageData,
        formData: localFormData.value,
      });
    } catch (error) {
      console.error("解析表单项显示条件失败:", error, item);
      return true;
    }
  }

  return true;
};

// 解析表单配置，过滤不可见项
const resolvedFormConfig = computed(() => {
  if (!props.formConfig) return [] as FormDialogConfigItem[];
  return props.formConfig.filter((item) => resolveFormItemVisibility(item));
});

// 表单验证规则
const formRules = computed(() => {
  const rules: Record<string, any> = {};
  resolvedFormConfig.value.forEach((item) => {
    if (!item.prop) return;
    rules[item.prop] = [];

    if (typeof item.required === "boolean" && item.required) {
      const message = getPlaceholder(item);
      rules[item.prop].push({
        required: true,
        message,
        trigger: ["change", "blur"],
      });
    }

    if (
      typeof item.required === "function" &&
      item.required({
        pageData,
        formData: localFormData.value,
      })
    ) {
      const message = getPlaceholder(item);
      rules[item.prop].push({
        required: true,
        message,
        trigger: ["change", "blur"],
      });
    }

    if (item.rules && Array.isArray(item.rules)) {
      rules[item.prop].push(...item.rules);
    }
  });
  return rules;
});

// 处理上传组件的同步逻辑
const { handleFormDataChange, handleDialogVisibleChange } = useUploadSync({
  uploadRef,
  getFormData: () => props.formData,
  getDialogVisible: () => props.modelValue,
  isEdit: () => props.isEdit,
  getResolvedFormConfig: () => resolvedFormConfig.value,
});

// 同步外部表单数据与上传组件的文件列表
watch(
  () => props.formData,
  (newData, oldData) => {
    handleFormDataChange(newData, oldData);
  },
  { deep: true }
);

// 监听弹窗显隐，处理上传组件的初始化/清理
watch(
  () => props.modelValue,
  (visible) => {
    handleDialogVisibleChange(visible);
    if (visible) {
      nextTick(() => {
        formRef.value?.clearValidate();
      });
    }
  }
);

// 生成动态组件的属性和事件绑定
const { getComponentProps, getComponentEvents } = createComponentBindings({
  formData: localFormData,
  isEdit,
});

// 检查插槽内容，判断是否为数据驱动模式
const checkSlotContent = createSlotContentChecker(slots, resolvedFormConfig);

// 验证上传组件
const validateUploadComponents = async () => {
  // 如果没有上传组件，直接返回 true
  if (
    !resolvedFormConfig.value.some(
      (item) => item.type === "upload" || item.type === "uploadCard"
    )
  )
    return true;

  const uploadInstances = Array.isArray(uploadRef.value)
    ? uploadRef.value.filter(Boolean)
    : uploadRef.value
    ? [uploadRef.value]
    : [];
  // 没有可操作的上传组件实例则直接通过
  if (!uploadInstances.length) return true;

  const ossIdList: string[] = [];
  const validationResult = [];
  for (const uploadComponent of uploadInstances) {
    if (uploadComponent && typeof uploadComponent.validate === "function") {
      const isValid = await uploadComponent.validate();
      if (!isValid) {
        validationResult.push(false);
      }
    }
  }

  if (validationResult.includes(false)) {
    return false;
  }

  // 开始上传文件
  for (const uploadComponent of uploadInstances) {
    if (
      uploadComponent &&
      typeof uploadComponent.startUploadTask === "function"
    ) {
      await uploadComponent.startUploadTask();
    }

    for (const key in uploadComponent.localFormData) {
      uploadComponent.localFormData[key].forEach((file: any) => {
        if (file.ossId) {
          ossIdList.push(file.ossId);
        }
      });
    }
  }

  if (ossIdList.length > 0) {
    localFormData.value.ossIdList = ossIdList;
  }

  return true;
};

// 搜索数据成功回调
const searchDataSuccessCallback = inject("searchDataSuccessCallback");
// 更新表单数据方法
async function updatedFormDataFun() {
  await pageData?.api?.update?.(localFormData.value);
}

// 提供更新资料方法，给上传组件删除文件时候保存
provide("updatedFormDataFun", updatedFormDataFun);

// 提交数据并关闭弹窗
const submitDataAndClose = async () => {
  submitLoading.value = true;

  try {
    if (props.isEdit && pageData?.api?.update) {
      await updatedFormDataFun();
      pageData.getData?.(pageData.api?.list, searchDataSuccessCallback);
      ElMessage.success("更新成功");
    } else if (!props.isEdit && pageData?.api?.add) {
      await pageData.api.add(localFormData.value);
      ElMessage.success("新增成功");
      // 新增成功后根据当前数据总数决定刷新方式
      if ((pageData.total ?? 0) < (pageData.params?.pageSize ?? 10)) {
        // 当前数据总数未满一页，新增后直接刷新当前页
        pageData.getData?.(pageData.api?.list, searchDataSuccessCallback);
      } else if (
        (pageData.total ?? 0) <
        (pageData.params?.pageSize ?? 10) * (pageData.params?.pageNum ?? 1)
      ) {
        pageData.getData?.(pageData.api?.list, searchDataSuccessCallback);
      }
    }
    emit("submitDataSuccess");
    visible.value = false;
  } finally {
    submitLoading.value = false;
  }
};

// 提交表单
const handleSubmit = async () => {
  try {
    submitLoading.value = true;
    const isDataDriven = checkSlotContent();

    if (isDataDriven) {
      // 数据驱动模式：内部验证
      const isValid = await formRef.value?.validate();
      if (!isValid) {
        {
          submitLoading.value = false;
          return;
        }
      }

      const uploadValid = await validateUploadComponents();
      if (!uploadValid) {
        submitLoading.value = false;
        return;
      }

      await submitDataAndClose();
    } else {
      // 插槽模式：父组件验证
      await new Promise<void>((resolve, reject) => {
        emit("submit", localFormData.value, props.isEdit, (error?: Error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });

      await submitDataAndClose();
    }
  } catch (error) {
    submitLoading.value = false;

    if (error && typeof error === "object" && "errorFields" in error) {
      ElMessage.warning("请检查表单填写是否正确");
    } else {
      console.error("表单提交错误:", error);
    }
  }
};

// 关闭弹窗
const handleClose = () => {
  formRef.value?.resetFields();
  formRef.value?.clearValidate();
  emit("close");
};

// 子组件获取父组件中的数据
function handleGetLocalData(func: (data: any) => void) {
  func(localFormData.value);
}

// 上传组件实例注册与清理（供子组件回调）
function registerUploadRef(el: any | null) {
  if (!el) return;
  if (!Array.isArray(uploadRef.value)) uploadRef.value = [];
  // 避免重复添加
  if (!uploadRef.value.includes(el)) uploadRef.value.push(el);
}

function clearUploadRefs() {
  uploadRef.value = [];
}

defineExpose({
  formRef,
  handleSubmit,
});
</script>

<style>
.page-template-drawer.el-drawer {
  overflow: visible !important;
}

.page-template-drawer .el-drawer__header {
  margin-bottom: 10px !important;
}
</style>

<style scoped>
.close-button {
  padding: 20px 10px;
  text-align: center;
  height: 120px;
  width: 40px;
  line-height: 40px;
  font-size: 16px;
  font-weight: bold;
  background-color: #f59a23;
  border-radius: 5px 0px 0px 5px;
  color: #fff;
  left: -76px;
  top: 200px;
  cursor: pointer;
  border: 2px solid #fff !important;
  border-right: none !important;
  overflow: hidden;
}

.drawerTitle {
  display: flex;
  align-items: center;
  border-bottom: 2px solid #f59a23;
  border-radius: 10px;
  padding-left: 20px;
  padding-bottom: 8px;
  padding-top: 20px;
  position: sticky;
  top: 0;
  background-color: #fff;
  z-index: 10;
  margin: 0;
  font-weight: 700;
}
</style>
