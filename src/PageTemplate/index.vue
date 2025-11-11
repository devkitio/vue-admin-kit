<!--
 * @Date: 2025-10-11 17:39:09
 * @LastEditTime: 2025-11-11 09:41:55
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/index.vue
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
import { ref, computed, inject, provide, onMounted } from "vue";
import { ElMessage } from "element-plus";
import type { pageDataType } from "../Table/types";
import SearchForm from "./components/search/SearchForm.vue";
import DetailDialog from "./components/dialogs/DetailDialog.vue";
import FormDialog from "./components/dialogs/FormDialog.vue";
import type { ColumnConfigItem } from "./types/index";
import { useSize } from "./hooks/useSize";
import { rewriteEditTitle } from "./utils/rewriteEditTitle";
import { importFile } from "./utils/importFile";
import { downloadFile } from "./utils/downloadFile";
import { useTableHeightEmitter } from "./utils/useTableHeightEmitter";

// 注入表单项尺寸
const { formItemSize } = useSize();
provide("formItemSize", formItemSize);

const props = withDefaults(
  defineProps<{
    columnsConfig?: ColumnConfigItem[];
    dictTypes?: string[];
    autoIntegration?: boolean;
    provideName?: string;
  }>(),
  {
    autoIntegration: true,
    provideName: "pageData",
  }
);

// 获取注入数据的名称  可共存多个实例
const provideName = props.provideName;
const pageData: pageDataType = inject(provideName);
if (!pageData) {
  throw new Error(
    `PageTemplate 组件未找到名为 "${provideName}" 的 pageData，请确保在父组件中通过 useState 提供了该数据。`
  );
}
provide("formItemSize", formItemSize);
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
]); // 定义事件

const { emitSetTableHeight } = useTableHeightEmitter(emit);

// 提交成功事件
function submitDataSuccess() {
  emit("submitDataSuccess");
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

// 弹窗状态
const detailVisible = ref(false);
const dialogLoading = ref(false); //弹窗是否加载中
const formVisible = ref(false);
const formTitle = ref("");
const detailData = ref<Record<string, any>>({});
const formData = ref<Record<string, any>>({});
const submitLoading = ref(false);
const isEdit = ref(false);

/**
 * 应用默认值到目标对象
 * @param target 目标对象
 * @param config 配置数组，包含 prop 和 defaultValue
 * @param ctx 可选的上下文对象，传递给 defaultValue 函数
 * @description 遍历配置数组，对于每个配置项：
 * - 如果 target 对象中对应的 prop 路径值为空字符串或 null/undefined，则设置为 defaultValue。
 * - 如果 defaultValue 是函数，则调用该函数并传递 ctx 作为参数以获取默认值。
 * - 支持嵌套路径，如 'a.b.c'。
 */
function applyDefaultValues(
  target: Record<string, any> | undefined,
  config: Array<{ prop?: string; defaultValue?: any }> | undefined,
  ctx?: any
) {
  if (!target || !config?.length) return;

  // 读取嵌套路径值，如 'a.b.c'
  const getByPath = (obj: any, path: string) => {
    if (!obj) return undefined;
    const keys = path.split(".");
    let cur = obj;
    for (const k of keys) {
      if (cur == null) return undefined;
      cur = cur[k];
    }
    return cur;
  };

  // 设置嵌套路径值，如 'a.b.c'，必要时创建中间对象
  const setByPath = (obj: any, path: string, value: any) => {
    const keys = path.split(".");
    let cur = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (cur[key] == null || typeof cur[key] !== "object") {
        cur[key] = {};
      }
      cur = cur[key];
    }
    cur[keys[keys.length - 1]] = value;
  };

  config.forEach((item: any) => {
    const propPath = item?.prop as string | undefined;
    if (!propPath) return;
    const hasDefault = item?.defaultValue !== undefined;
    const currentVal = getByPath(target, propPath);
    const needSet = currentVal === "" || currentVal == null;
    if (hasDefault && needSet) {
      const defVal =
        typeof item.defaultValue === "function"
          ? item.defaultValue(ctx)
          : item.defaultValue;
      setByPath(target, propPath, defVal);
    }
  });
}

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

// 提供搜索数据成功回调 可以修改接口返回的数据
function searchDataSuccess(res) {
  emit("getDataSuccess", res);
}
provide("searchDataSuccessCallback", searchDataSuccess);

// 搜索
function handleSearch() {
  emit("search");
  if (pageData?.api?.list) {
    pageData.getData(pageData.api.list, searchDataSuccess);
  }
}

// 重置
function handleReset() {
  emit("reset");
  handleSearch();
}

/**
 * 详情：打开详情弹窗，失败回退显示行数据
 * 默认调用 api 里面的 detail 方法
 * @param row 行数据 或 主键ID
 */
async function handleDetail(row: any) {
  try {
    emit("detail", row);

    detailData.value = {};
    detailVisible.value = true;
    dialogLoading.value = true;

    if (pageData?.api?.detail) {
      const res = await pageData.api.detail(row.id || row);
      if (res.code === 200) {
        detailData.value = res.data;
      } else {
        detailData.value = row;
      }
    } else {
      detailData.value = { ...row };
    }
  } catch (error) {
    console.error("获取详情失败:", error);
    ElMessage.error("获取详情失败");
    detailData.value = { ...row }; // 失败时至少显示基础数据
  } finally {
    dialogLoading.value = false;
  }
}

/**
 * 新增：打开表单抽屉并应用默认值
 * 默认调用 api 里面的 add 方法
 * @param data 会加入到表单数据中的初始数据
 * @param row 可选的行数据，用于动态标题等场景
 */
function handleAdd(data = {}, row?: any) {
  formTitle.value = rewriteEditTitle(formOptions.value.addTitle, row) || "新增";
  isEdit.value = false;
  formData.value = {};
  formVisible.value = true;
  // 添加默认值
  applyDefaultValues(formData.value, actualFormConfig.value as any, pageData);
  formData.value = { ...formData.value, ...data }; // 合并传入的数据
  emit("add", formData.value);
}

/**
 * 编辑：拉取详情并填充表单
 * 默认调用 api 里面的 detail 方法
 * @param row 行数据 或 主键ID
 * @param params 可选的额外参数对象，会覆盖从接口获取的数据
 */
async function handleEdit(row: any, params = {}) {
  try {
    formTitle.value =
      rewriteEditTitle(formOptions.value.editTitle, row) || "编辑";
    isEdit.value = true;
    formVisible.value = true;
    dialogLoading.value = true;

    if (pageData?.api?.detail) {
      const hasParams =
        params && typeof params === "object" && Object.keys(params).length > 0;
      const detailParams = hasParams ? params : row.id || row;
      const res = await pageData.api.detail(detailParams);
      if (res.code === 200) {
        // console.log('获取编辑数据成功:', res.data, params);
        formData.value = { ...res.data, ...params };
      } else {
        formData.value = row;
      }
    } else {
      formData.value = { ...row };
    }

    // 添加默认值
    applyDefaultValues(formData.value, actualFormConfig.value as any, pageData);

    emit("edit", formData.value);
  } catch (error) {
    console.error("获取编辑数据失败:", error);
    ElMessage.error("获取编辑数据失败");
    formData.value = { ...row }; // 失败时至少显示基础数据
  } finally {
    dialogLoading.value = false;
  }
}

// 提交表单
async function handleSubmit(
  data: any,
  edit: boolean,
  callback?: (error?: Error) => void
) {
  submitLoading.value = true;
  try {
    // 等待父组件的验证完成
    let validationPassed = false;

    await new Promise<void>((resolve, reject) => {
      const submitCallback = (error?: Error) => {
        if (error) {
          reject(error);
        } else {
          validationPassed = true;
          resolve();
        }
        // 同时调用从FormDialog传递过来的回调
        callback?.(error);
      };
      emit("submit", data, edit, submitCallback);
    });

    // 只有在验证通过时才刷新数据
    if (validationPassed && props.autoIntegration && pageData?.api?.list) {
      await pageData.getData(pageData.api.list, searchDataSuccess);
    }
  } catch (error) {
    console.error("提交失败:", error);
  } finally {
    submitLoading.value = false;
  }
}

/**
 * 删除：支持单条与批量删除并自动刷新
 * 默认调用 api 里面的 delete 方法
 * @param ids 主键ID数组
 */
async function handleDelete(ids: any[]) {
  try {
    emit("delete", ids);

    if (props.autoIntegration && pageData?.api?.delete && pageData?.api?.list) {
      if (ids.length === 1 && typeof ids[0] === "object" && ids[0].id) {
        await pageData.delData(
          pageData.api.delete,
          pageData.api.list,
          ids[0],
          "id"
        );
      } else {
        await pageData.delData(
          pageData.api.delete,
          pageData.api.list,
          undefined,
          "id"
        );
      }
    }
  } catch (error) {
    console.error("删除失败:", error);
  }
}

// 关闭详情弹窗
function handleDetailClose() {
  detailData.value = {};
  dialogLoading.value = false;
}

export interface PageTemplateExposed {
  /**
   * 导入文件：选择 Excel → 上传 → 刷新列表；失败自动下载错误明细
   * @see import('./utils/importFile').importFile
   */
  importFile: typeof import("./utils/importFile").importFile;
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
  downloadFile: typeof import("./utils/downloadFile").downloadFile;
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
  if (pageData?.params && Object.keys(pageData.params).length > 0) {
    handleSearch();
  }
});

// 关闭抽屉
function drawerClose() {
  emit("drawerClose");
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
