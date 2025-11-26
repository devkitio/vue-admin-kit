<!--
 * @Date: 2025-10-11 17:39:09
 * @LastEditTime: 2025-11-10 14:00:48
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/index.vue
 * @Description: 页面模板组件
-->
<template>
  <div class="page-template">
    <div id="page-template-header">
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
    </div>

    <slot name="table" />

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
        <slot name="form" :formData="formData" :formRules="formRules" :isEdit="isEdit" />
      </template>
    </FormDialog>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, inject, toRef, provide, onMounted } from 'vue';
import type { pageDataType } from '../Table/types';
import SearchForm from './components/search/SearchForm.vue';
import DetailDialog from './components/dialogs/DetailDialog.vue';
import FormDialog from './components/dialogs/FormDialog.vue';
import type { ColumnConfigItem } from './types/index';
import { useSize } from './hooks/useSize';
import { importFile } from './utils/importFile';
import { downloadFile } from './utils/downloadFile';
import { useTableHeightEmitter } from './utils/useTableHeightEmitter';
import { applyDefaultValues } from './utils/applyDefaultValues';
import { useCrudOperations } from './hooks/useCrudOperations';

// 注入表单项尺寸
const { formItemSize } = useSize();
provide('formItemSize', formItemSize);

const props = withDefaults(
  defineProps<{
    columnsConfig?: ColumnConfigItem[];
    dictTypes?: string[];
    autoIntegration?: boolean;
    provideName?: string;
  }>(),
  {
    autoIntegration: true,
    provideName: 'pageData'
  }
);

// 获取注入数据的名称  可共存多个实例
const provideName = props.provideName;
const pageData: pageDataType = inject(provideName);
if (!pageData) {
  throw new Error(`PageTemplate 组件未找到名为 "${provideName}" 的 pageData，请确保在父组件中通过 useState 提供了该数据。`);
}
provide('pageData', pageData);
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
  'search',
  'reset',
  'add',
  'edit',
  'detail',
  'submit',
  'delete',
  'getDataSuccess',
  'drawerClose',
  'submitDataSuccess',
  'setTableHeight'
]); // 定义事件

const { emitSetTableHeight } = useTableHeightEmitter(emit);

// 提交成功事件
function submitDataSuccess() {
  emit('submitDataSuccess');
}

// 设置表格高度
function setTableHeight() {
  emitSetTableHeight();
}

const searchFormRef = ref(); // 搜索表单ref
const formDialogRef = ref(); // 表单弹窗ref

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
  if (!rawSearchConfig.value || Array.isArray(rawSearchConfig.value)) return {};
  return rawSearchConfig.value.options;
});

// 表单配置
const actualFormConfig = computed(() => {
  if (!pageData.formConfig) return [];
  if (Array.isArray(pageData.formConfig)) return pageData.formConfig;
  return pageData.formConfig.config;
});

// 表单选项
const formOptions = computed(() => {
  if (!pageData.formConfig || Array.isArray(pageData.formConfig)) return {};
  return pageData.formConfig.options;
});

// 提供搜索数据成功回调 可以修改接口返回的数据
function searchDataSuccess(res) {
  emit('getDataSuccess', res);
}
provide('searchDataSuccessCallback', searchDataSuccess);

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
  handleDetailClose
} = useCrudOperations(pageData, emit, {
  autoIntegration: toRef(props, 'autoIntegration'),
  formOptions,
  actualFormConfig,
  searchDataSuccess
});

// 设置搜索参数默认值
const setDefaultValues = () => {
  if (pageData?.params) {
    applyDefaultValues(pageData.params, actualSearchConfig.value as any, pageData);
  }
};

// 搜索
function handleSearch() {
  emit('search');
  if (pageData?.api?.list) {
    pageData.getData(pageData.api.list, searchDataSuccess);
  }
}

// 重置
function handleReset() {
  emit('reset');
  handleSearch();
}

export interface PageTemplateExposed {
  /**
   * 导入文件：选择 Excel → 上传 → 刷新列表；失败自动下载错误明细
   * @see import('./utils/importFile').importFile
   */
  importFile: typeof import('./utils/importFile').importFile;
  /** 新增：打开表单抽屉并应用默认值
   * @param data 可选的初始表单数据
   * @param row 可选的行数据，用于动态标题等场景
   */
  handleAdd: typeof handleAdd;
  /** 编辑：拉取详情并填充表单 */
  handleEdit: typeof handleEdit;
  /** 详情：打开详情弹窗，失败回退显示行数据 */
  handleDetail: typeof handleDetail;
  /** 删除：支持单条与批量删除并自动刷新 */
  handleDelete: typeof handleDelete;
  /** 搜索：触发 pageData.getData 并回调 getDataSuccess */
  handleSearch: typeof handleSearch;
  /** 重置：重置搜索条件并重新查询 */
  handleReset: typeof handleReset;
  /**
   * 下载文件：调用下载接口获取 Blob 并保存到本地
   * @see import('./utils/downloadFile').downloadFile
   */
  downloadFile: typeof import('./utils/downloadFile').downloadFile;
}

defineExpose<PageTemplateExposed>({
  handleAdd,
  handleEdit,
  handleDetail,
  handleDelete,
  handleSearch,
  handleReset,
  importFile,
  downloadFile
});

onMounted(() => {
  setDefaultValues();
  if (pageData?.params && Object.keys(pageData.params).length > 0) {
    handleSearch();
  }
});

// 关闭抽屉
function drawerClose() {
  emit('drawerClose');
}
</script>

<style scoped>
.page-template {
  padding-right: 16px;
}

.table-section {
  background: #fff;
  border-radius: 8px;
}
</style>
