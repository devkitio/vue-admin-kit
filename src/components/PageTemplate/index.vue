<!--
 * @Date: 2025-10-11 17:39:09
 * @LastEditTime: 2025-12-22 10:45:43
 * @FilePath: /PageTemplate/src/components/PageTemplate/index.vue
 * @Description: 页面模板组件
-->
<template>
  <div class="admin-kit-page-template">
    <div
      v-if="slots.header || actualSearchConfig?.length"
      v-show="pageData.showSearch"
      ref="queryFormRef"
      class="pb-10px"
    >
      <el-card shadow="hover">
        <slot name="header" />

        <!-- 搜索区域 -->
        <SearchForm
          v-if="actualSearchConfig?.length"
          ref="searchFormRef"
          :search-config="actualSearchConfig"
          :search-options="searchOptions"
          :form-item-size="formItemSize"
          @search="handleSearch"
          @reset="handleReset"
          @set-table-height="setTableHeight"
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
      :detail-data="detailData"
      :form-config="actualFormConfig"
      :loading="dialogLoading"
      :form-options="formOptions"
      @close="handleDetailClose"
    >
      <template #detail="{ detailData }">
        <slot name="detail" :detail-data="detailData" />
      </template>
    </DetailDialog>

    <!-- 表单弹窗 -->
    <FormDialog
      ref="formDialogRef"
      v-model="formVisible"
      v-model:form-data="formData"
      v-model:submit-loading="submitLoading"
      :title="formTitle"
      :form-config="actualFormConfig"
      :form-options="formOptions"
      :is-edit="isEdit"
      :loading="dialogLoading"
      :form-item-size="formItemSize"
      @submit="handleSubmit"
      @submit-data-success="submitDataSuccess"
      @close="drawerClose"
    >
      <template #form="{ formData, formRules, isEdit }">
        <slot
          name="form"
          :form-data="formData"
          :form-rules="formRules"
          :is-edit="isEdit"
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

import type {
  pageDataType,
  ColumnConfigItem,
  PageTemplateExposed,
} from "@/types";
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
import { useConfigNormalization } from "./hooks/useConfigNormalization";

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
    /** 页面数据，不传则尝试注入 */
    pageData?: pageDataType;
    /**
     * 实例隔离标识符
     * - 不传：使用默认单例模式（适用于一个页面一个表格）
     * - 传入 string 或 Symbol：创建独立的高度状态实例（适用于同一页面多个表格、Tab/v-show 切换等场景）
     *
     * 注意：同一个 instanceKey 的 PageTemplate 和 Table 会共享高度状态
     */
    instanceKey?: string | symbol;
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
const injectedPageData = inject<pageDataType>(provideName);
const pageData = props.pageData || injectedPageData!;

if (!pageData) {
  throw new Error(
    `PageTemplate 组件未找到名为 "${provideName}" 的 pageData，请确保在父组件中通过 useState 提供了该数据，或通过 props 传入。`
  );
}
provide("pageData", pageData);

// 提供 instanceKey 给子组件（Table）使用
provide("tableHeightInstanceKey", props.instanceKey);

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

// 使用共享的表格高度状态（支持实例隔离）
const { queryFormRef } = useTableHeight({
  instanceKey: props.instanceKey,
});

// 搜索配置处理
const rawSearchConfig = computed(() => pageData?.searchConfig);
const { actualConfig: actualSearchConfig, options: searchOptions } =
  useConfigNormalization(rawSearchConfig, { labelWidth: undefined });

// 表单配置处理
const rawFormConfig = computed(() => pageData?.formConfig);
const { actualConfig: actualFormConfig, options: formOptions } =
  useConfigNormalization(rawFormConfig, { labelWidth: undefined });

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
