<!--
 * @Date: 2025-10-11 17:39:09
 * @LastEditTime: 2025-12-23 16:24:14
 * @FilePath: /PageTemplate/src/components/PageTemplate/index.vue
 * @Description: 页面模板组件
-->
<template>
  <div class="admin-kit-page-template">
    <!-- 搜索区域 -->
    <div
      v-if="hasSearchArea"
      v-show="pageData.showSearch"
      ref="queryFormRef"
      class="pb-10px"
    >
      <component
        :is="showSearchCard ? ElCard : 'div'"
        v-bind="showSearchCard ? { shadow: 'hover' } : {}"
      >
        <slot name="header" />
        <SearchForm
          v-if="actualSearchConfig?.length"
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
      </component>
    </div>

    <!-- 表格区域 -->
    <el-card v-if="showTableCard" shadow="hover">
      <slot name="table" />
    </el-card>
    <slot v-else name="table" />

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
  computed,
  inject,
  toRef,
  provide,
  onMounted,
  onActivated,
  onDeactivated,
  useSlots,
  ref,
  watch,
  nextTick,
} from "vue";
import { ElCard } from "element-plus";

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
import { usePageTemplateConfig } from "./config";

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
  }>(),
  {
    autoIntegration: true,
    autoGetList: true,
    provideName: "pageData",
  }
);

const slots = useSlots();

// 表单项尺寸：优先使用 pageData.ui.formItemSize > props.size > 全局配置
const { formItemSize: storeSize } = useSize();
const formItemSize = computed<FormItemSizeType>(() => {
  return pageData.ui?.formItemSize || props.size || storeSize.value;
});
provide("formItemSize", formItemSize);

// 获取注入数据的名称，可共存多个实例
const provideName = props.provideName;
const injectedPageData = inject<pageDataType>(provideName);
const pageData = props.pageData || injectedPageData!;

if (!pageData) {
  throw new Error(
    `PageTemplate 组件未找到名为 "${provideName}" 的 pageData，请确保在父组件中通过 useState 提供了该数据，或通过 props 传入。`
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

// 表格高度状态（创建后 provide 给 Table 使用）
const tableHeightState = useTableHeight({
  otherHeight: () => otherHeight.value,
  tableCardPadding: () => tableCardPadding.value,
});
const { queryFormRef: sharedQueryFormRef, calculateTableHeight } =
  tableHeightState;
provide("tableHeightState", tableHeightState);

// 本地 ref 用于模板绑定，然后同步到共享状态
const queryFormRef = ref<HTMLElement | null>(null);

// 同步本地 ref 到共享状态
function syncQueryFormRef() {
  sharedQueryFormRef.value = queryFormRef.value;
}

// 监听本地 ref 变化，同步到共享状态
watch(queryFormRef, syncQueryFormRef, { immediate: true });

// keep-alive 激活时重新同步 ref 并计算高度
onActivated(async () => {
  tableHeightState.setActive(true);
  // 等待多个 tick 确保 DOM 完全渲染
  await nextTick();
  await nextTick();
  syncQueryFormRef();
  // 再等一个 tick 确保 ref 同步完成
  await nextTick();
  // 强制计算高度
  calculateTableHeight();
});

// keep-alive 停用时标记为非激活
onDeactivated(() => {
  tableHeightState.setActive(false);
});

// 是否显示搜索区域
const hasSearchArea = computed(
  () => slots.header || actualSearchConfig.value?.length
);

// UI 配置辅助函数：兼容简写和完整格式
function isCardShow(config: boolean | { show: boolean } | undefined): boolean {
  if (typeof config === "boolean") return config;
  return config?.show ?? false;
}

// 是否显示搜索区域卡片
const showSearchCard = computed(() => isCardShow(pageData.ui?.searchCard));

// 是否显示表格区域卡片
const showTableCard = computed(() => isCardShow(pageData.ui?.tableCard));

// 计算 tableCard 额外高度（border 等）
// 优先级：页面级配置 > 全局配置，默认为 8px
const globalConfig = usePageTemplateConfig();
const tableCardPadding = computed(() => {
  if (!showTableCard.value) return 0;
  // 优先使用页面级配置
  if (pageData.ui?.tableCardPadding !== undefined) {
    return pageData.ui.tableCardPadding;
  }
  // 其次使用全局配置
  return globalConfig.ui.tableCardPadding;
});

// 计算 otherHeight（从 tableOptions 获取）
const otherHeight = computed(() => {
  const value = pageData.tableOptions?.otherHeight;
  if (typeof value === "function") {
    return value();
  }
  return value ?? 0;
});

// 搜索配置处理
const rawSearchConfig = computed(() => pageData?.searchConfig);
const { actualConfig: actualSearchConfig, options: searchOptions } =
  useConfigNormalization(rawSearchConfig, { labelWidth: undefined });

// 表单配置处理
const rawFormConfig = computed(() => pageData?.formConfig);
const { actualConfig: actualFormConfig, options: formOptions } =
  useConfigNormalization(rawFormConfig, { labelWidth: undefined });

// 提供搜索数据成功回调，可以修改接口返回的数据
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

// 设置表格高度
function setTableHeight() {
  emitSetTableHeight();
}

// 提交成功事件
function submitDataSuccess() {
  emit("submitDataSuccess");
}

// 关闭抽屉
function drawerClose() {
  emit("drawerClose");
}

// 设置搜索参数默认值
function setDefaultValues() {
  if (pageData?.params) {
    applyDefaultValues(
      pageData.params,
      actualSearchConfig.value as any,
      pageData
    );
  }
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
