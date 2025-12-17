<!--
 * @Date: 2025-10-11 17:39:09
 * @LastEditTime: 2025-12-17 10:36:06
 * @FilePath: /PageTemplate/src/components/PageTemplate/index.vue
 * @Description: 页面模板组件
-->
<template>
  <div class="admin-kit-page-template">
    <div
      v-if="slots.header || actualSearchConfig?.length"
      id="page-template-header"
      class="pb-10px"
      ref="queryFormRef"
      v-show="pageData.showSearch"
    >
      <el-card shadow="hover">
        <slot name="header" />

        <!-- 搜索区域 -->
        <SearchForm
          v-if="actualSearchConfig?.length"
          :searchConfig="actualSearchConfig"
          :searchOptions="searchOptions"
          ref="searchFormRef"
          :formItemSize="formItemSize"
          @search="handleSearch"
          @reset="handleReset"
          @setTableHeight="setTableHeight"
        >
          <template #search>
            <slot name="search" />
          </template>
        </SearchForm>
      </el-card>
    </div>

    <el-card v-if="slots.table" shadow="hover">
      <slot name="table" />
    </el-card>

    <!-- 详情弹窗 -->
    <DetailDialog
      v-model="detailVisible"
      :detailData="detailData"
      :formConfig="actualFormConfig"
      :loading="dialogLoading"
      @close="handleDetailClose"
      :formOptions="formOptions"
    >
      <template #detail="{ detailData }">
        <slot name="detail" :detailData="detailData" />
      </template>
    </DetailDialog>

    <!-- 表单弹窗 -->
    <FormDialog
      v-model="formVisible"
      :title="formTitle"
      v-model:formData="formData"
      :formConfig="actualFormConfig"
      :formOptions="formOptions"
      :isEdit="isEdit"
      v-model:submitLoading="submitLoading"
      ref="formDialogRef"
      :loading="dialogLoading"
      :formItemSize="formItemSize"
      @submit="handleSubmit"
      @submitDataSuccess="submitDataSuccess"
      @close="drawerClose"
    >
      <template #form="{ formData, formRules, isEdit }">
        <slot
          name="form"
          :formData="formData"
          :formRules="formRules"
          :isEdit="isEdit"
        />
      </template>
    </FormDialog>
  </div>
</template>

<script lang="ts" setup>
import {
  ref,
  computed,
  inject,
  toRef,
  provide,
  onMounted,
  useSlots,
} from "vue";
import { ElCard } from "element-plus";

const slots = useSlots();

import type { pageDataType, ColumnConfigItem } from "@/types";
import SearchForm from "./components/search/SearchForm.vue";
import DetailDialog from "./components/dialogs/DetailDialog.vue";
import FormDialog from "./components/dialogs/FormDialog.vue";
import { useSize } from "./hooks/useSize";
import { importFile } from "./utils/importFile";
import { downloadFile } from "./utils/downloadFile";
import { useTableHeightEmitter } from "./utils/useTableHeightEmitter";
import { applyDefaultValues } from "./utils/applyDefaultValues";
import { useCrudOperations } from "./hooks/useCrudOperations";
import { useTableHeight } from "@/shared/hooks/useTableHeight";

type FormItemSizeType = "small" | "default" | "large";

const props = withDefaults(
  defineProps<{
    columnsConfig?: ColumnConfigItem[];
    dictTypes?: string[];
    autoIntegration?: boolean;
    autoGetList?: boolean;
    provideName?: string;
    /** 表单项尺寸，不传则从全局 store 获取 */
    size?: FormItemSizeType;
  }>(),
  {
    autoIntegration: true,
    autoGetList: true,
    provideName: "pageData",
  }
);

// 表单项尺寸：优先使用 props 传入，否则从 store 获取
const { formItemSize: storeSize } = useSize();
const formItemSize = computed<FormItemSizeType>(() => {
  return props.size || storeSize.value;
});
provide("formItemSize", formItemSize);

// 获取注入数据的名称  可共存多个实例
const provideName = props.provideName;
const pageData: pageDataType = inject(provideName)!;
if (!pageData) {
  throw new Error(
    `PageTemplate 组件未找到名为 "${provideName}" 的 pageData，请确保在父组件中通过 useState 提供了该数据。`
  );
}
provide("pageData", pageData);

/**
 * 事件定义
 * @event search 搜索事件
 * @event reset 重置事件
 * @event add 新增事件
 * @event edit 编辑事件
 * @event detail 详情事件
 * @event submit 提交事件
 * @event delete 删除事件
 * @event getDataSuccess 获取数据成功事件
 * @event drawerClose 抽屉关闭事件
 * @event submitDataSuccess 提交成功事件
 * @event setTableHeight 设置表格高度事件
 */
const emit = defineEmits([
  "search",
  "reset",
  "add",
  "edit",
  "detail",
  "submit",
  "delete",
  "getDataSuccess",
  "drawerClose",
  "submitDataSuccess",
  "setTableHeight",
]);

const { emitSetTableHeight } = useTableHeightEmitter(
  emit as (event: string, ...args: any[]) => void
);

// 提交成功事件
function submitDataSuccess() {
  emit("submitDataSuccess");
}

// 设置表格高度
function setTableHeight() {
  emitSetTableHeight();
}

const searchFormRef = ref();
const formDialogRef = ref();

// 使用共享的表格高度状态
const { queryFormRef } = useTableHeight();

// 搜索配置项目 可能包含两种格式
const rawSearchConfig = computed(() => pageData?.searchConfig);

// 搜索配置
const actualSearchConfig = computed(() => {
  if (!rawSearchConfig.value) return [];
  if (Array.isArray(rawSearchConfig.value)) return rawSearchConfig.value;
  return rawSearchConfig.value.config;
});

// 搜索表单选项
const searchOptions = computed(() => {
  if (!rawSearchConfig.value || Array.isArray(rawSearchConfig.value))
    return { labelWidth: undefined };
  return rawSearchConfig.value.options || { labelWidth: undefined };
});

// 表单配置
const actualFormConfig = computed(() => {
  if (!pageData.formConfig) return [];
  if (Array.isArray(pageData.formConfig)) return pageData.formConfig;
  return pageData.formConfig.config;
});

// 表单选项
const formOptions = computed(() => {
  if (!pageData.formConfig || Array.isArray(pageData.formConfig))
    return { labelWidth: undefined };
  return pageData.formConfig.options || { labelWidth: undefined };
});

// 提供搜索数据成功回调 可以修改接口返回的数据
function searchDataSuccess(res: any) {
  emit("getDataSuccess", res);
}
provide("searchDataSuccessCallback", searchDataSuccess);

const {
  detailVisible,
  dialogLoading,
  formVisible,
  formTitle,
  detailData,
  formData,
  submitLoading,
  isEdit,
  handleDetail,
  handleAdd,
  handleEdit,
  handleSubmit,
  handleDelete,
  handleDetailClose,
} = useCrudOperations(
  pageData,
  emit as (event: string, ...args: any[]) => void,
  {
    autoIntegration: toRef(props, "autoIntegration"),
    formOptions,
    actualFormConfig,
    searchDataSuccess,
  }
);

// 设置搜索参数默认值
const setDefaultValues = () => {
  if (pageData?.params) {
    applyDefaultValues(
      pageData.params,
      actualSearchConfig.value as any,
      pageData
    );
  }
};

// 搜索
function handleSearch() {
  emit("search");
  if (pageData?.api?.list && pageData.getData) {
    pageData.getData(pageData.api.list, searchDataSuccess);
  }
}

// 重置
function handleReset() {
  emit("reset");
  handleSearch();
}

export interface PageTemplateExposed {
  importFile: typeof importFile;
  handleAdd: typeof handleAdd;
  handleEdit: typeof handleEdit;
  handleDetail: typeof handleDetail;
  handleDelete: typeof handleDelete;
  handleSearch: typeof handleSearch;
  handleReset: typeof handleReset;
  downloadFile: typeof downloadFile;
}

defineExpose<PageTemplateExposed>({
  handleAdd,
  handleEdit,
  handleDetail,
  handleDelete,
  handleSearch,
  handleReset,
  importFile,
  downloadFile,
});

onMounted(() => {
  setDefaultValues();
  if (props.autoGetList) {
    handleSearch();
  }
});

// 关闭抽屉
function drawerClose() {
  emit("drawerClose");
}
</script>

<style>
/**
 * 防止滚动条出现/消失导致的页面抖动
 * scrollbar-gutter: stable 会预留滚动条空间
 */
.admin-kit-page-template {
  scrollbar-gutter: stable;
}

/**
 * 全局样式类，用户可在 html 或 body 上使用
 * 解决整个页面的滚动条抖动问题
 */
.admin-kit-stable-scrollbar {
  overflow-y: scroll; /* 兼容方案 */
  scrollbar-gutter: stable; /* 现代方案 */
}
</style>
