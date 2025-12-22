<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-22 10:46:07
 * @FilePath: /PageTemplate/src/components/Table/index.vue
 * @Description: 表格组件
-->
<template>
  <VxeGrid ref="gridRef" v-bind="gridProps" v-on="gridEventListeners">
    <!-- 父组件传入的命名插槽 -->
    <template
      v-for="(slotFn, slotName) in slots"
      :key="slotName"
      #[slotName]="slotProps"
    >
      <slot :name="slotName" v-bind="slotProps"></slot>
    </template>
    <!-- 左侧按钮 -->
    <template #toolbarButtons>
      <div mb-2 flex gap-4>
        <tableOperation
          :table-operation-config="tableOperationConfig.filter((item: any) => item.fixed && item.fixed == 'left')"
          :form-item-size="formItemSize"
        ></tableOperation>
      </div>
    </template>
    <!-- 右侧工具栏 -->
    <template #toolbarTools>
      <div mb-2>
        <RightTableToolbar
          @query-table="getData()"
          @set-table-height="setTableHeight"
          @reload-column="reloadColumn"
        />
      </div>
    </template>

    <template #pager>
      <div pt-6 flex justify-end>
        <el-pagination
          :current-page="pageData.params?.pageNum"
          :page-size="pageData.params?.pageSize"
          :page-sizes="
            pageData.paginationConfig?.pageSizes ?? [10, 15, 20, 30, 50, 100]
          "
          :size="pageData.paginationConfig?.size ?? 'default'"
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="pageData.total"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </template>
  </VxeGrid>
</template>

<script setup lang="ts">
import { computed, ref, useSlots, inject, useAttrs } from "vue";
import { ElPagination } from "element-plus";
import { VxeGrid } from "vxe-table";

import RightTableToolbar from "./components/RightTableToolbar.vue";
import type { pageDataType } from "@/types";
import tableOperation from "./components/tableOperation";
import { useTableConfig } from "./hooks/useTableConfig";
import { useDictColumns } from "./hooks/useDictColumns";
import { useTagColumns } from "./hooks/useTagColumns";
import { usePagination } from "./hooks/usePagination";
import {
  useGridEventListeners,
  useGridAttrs,
} from "./hooks/useGridEventListeners";
import { usePackageAppConfig } from "@/shared/hooks/usePackageAppConfig";
import { useTableHeight } from "@/shared/hooks/useTableHeight";
import { usePermissionCheck } from "./hooks/usePermissionCheck";

const appConfig = usePackageAppConfig();
const pageData: pageDataType = inject("pageData")!;
const searchDataSuccessCallback = inject("searchDataSuccessCallback");

// 从 PageTemplate 注入的 instanceKey（用于实例隔离）
const injectedInstanceKey = inject<string | symbol | undefined>(
  "tableHeightInstanceKey",
  undefined
);

const props = withDefaults(
  defineProps<{
    otherHeight?: number;
    /**
     * 实例隔离标识符（可选）
     * - 优先使用 props 传入的值
     * - 其次使用从 PageTemplate 注入的值
     * - 都没有则使用默认单例模式
     */
    instanceKey?: string | symbol;
  }>(),
  {
    otherHeight: 0,
  }
);

const emit = defineEmits<{
  (event: "checkbox", records: unknown[]): void;
  (event: "getData"): void;
  (event: string, ...args: any[]): void;
}>();

const formItemSize = inject<"small" | "default" | "large" | "">("formItemSize");

// 表格高度状态（支持实例隔离）
// 优先使用 props.instanceKey，其次使用注入的 instanceKey
const { tableHeight, calculateTableHeight } = useTableHeight({
  instanceKey: props.instanceKey ?? injectedInstanceKey,
  otherHeight: () => props.otherHeight,
});

async function setTableHeight() {
  await calculateTableHeight();
}

const slots = useSlots();
const gridRef = ref();
const { checkPermission } = usePermissionCheck();

// 字典列处理
const { processedColumns: dictProcessedColumns } = useDictColumns(pageData);

// 标签列处理
const { processedColumns } = useTagColumns(dictProcessedColumns);

// 表格配置
const { baseTableOptions, finalColumns } = useTableConfig(
  pageData,
  checkPermission,
  formItemSize,
  processedColumns
);

// 分页处理
const { handlePageChange, handleSizeChange, getData } = usePagination(
  pageData,
  searchDataSuccessCallback
);

// 表格操作按钮配置
const tableOperationConfig = computed(
  () => pageData.tableOptions?.tableOperationConfig ?? []
);

// 表格配置项
const tableOptions = computed(() => {
  return {
    ...baseTableOptions.value,
    columns: finalColumns.value,
    height: tableHeight.value || 500,
    size: appConfig.tableSize.value,
    align: appConfig.tableAlign.value,
  };
});

// 选择checkbox
function handleCheckboxChange() {
  const $grid = gridRef.value;
  if (!$grid) {
    console.error("没有获取到表格实例");
    return;
  }

  const selectRecords = $grid.getCheckboxRecords();
  const selectReserveRecords = $grid.getCheckboxReserveRecords();
  const records = [...selectRecords, ...selectReserveRecords];
  pageData.selectChangeEvent(records);
  emit("checkbox", records);
}

//刷新列配置
function reloadColumn() {
  const $grid = gridRef.value;
  if (!$grid) {
    console.error("没有获取到表格实例");
    return;
  }
}

const attrs = useAttrs();

// 内部需要拦截的事件，保持现有复选逻辑
const eventInterceptors: Record<string, (...args: any[]) => void> = {
  "checkbox-change": () => handleCheckboxChange(),
  "checkbox-all": () => handleCheckboxChange(),
};

// 透传父组件的非事件属性
const gridAttrs = useGridAttrs(attrs);

// 合并默认表格配置与透传属性
const gridProps = computed(() => ({
  ...tableOptions.value,
  ...gridAttrs.value,
}));

// 事件监听器
const { gridEventListeners } = useGridEventListeners(
  attrs,
  pageData,
  eventInterceptors,
  getData,
  finalColumns
);

defineExpose({ gridRef });
</script>

<style scoped lang="scss">
:deep(.vxe-toolbar) {
  padding-top: 0;
}

:deep(.vxe-tools--operate) {
  margin-bottom: 10px;
}
</style>

<style>
:root {
  --vxe-loading-color: var(--el-color-primary);
  --vxe-ui-font-primary-color: var(--el-color-primary);
}
</style>
