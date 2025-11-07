<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-06 16:10:54
 * @FilePath: /ruoyi-36000Mng/src/components/Table/index.vue
 * @Description: 表格组件
-->
<template>
  <!-- <el-card shadow="hover"> -->
  <!-- 表格 -->
  <vxe-grid ref="gridRef" v-bind="gridProps" v-on="gridEventListeners">
    <!-- 父组件传入的命名插槽 -->
    <template
      v-for="(slotFn, slotName) in slots"
      :key="slotName"
      v-slot:[slotName]="slotProps"
    >
      <slot :name="slotName" v-bind="slotProps"></slot>
    </template>
    <!-- 左侧按钮 -->
    <template #toolbarButtons>
      <div mb-2 flex gap-4>
        <tableOperation
          :tableOperationConfig="
            tableOperationConfig.filter(
              (item) => item.fixed && item.fixed == 'left'
            )
          "
          :formItemSize="formItemSize"
        ></tableOperation>
      </div>
    </template>
    <!-- 右侧工具栏 -->
    <template #toolbarTools>
      <div mb-2>
        <RightTableToolbar
          @query-table="getData()"
          @setTableHeight="setTableHeight"
          @reloadColumn="reloadColumn"
        />
      </div>
    </template>

    <template #pager>
      <div pt-6 flex justify-end>
        <el-pagination
          :current-page="pageData.params.pageNum"
          :page-size="pageData.params.pageSize"
          :page-sizes="pageData.paginationConfig.pageSizes"
          :size="pageData.paginationConfig.size"
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="pageData.total"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </template>
  </vxe-grid>
  <!-- </el-card> -->
</template>

<script setup lang="ts">
import {
  computed,
  ref,
  useSlots,
  inject,
  onMounted,
  useAttrs,
  type Ref,
} from "vue";
import { useUserStore } from "@/shared/hooks/useUserConfig";
import RightTableToolbar from "./components/RightTableToolbar.vue";
import type { pageDataType } from "./types";
import tableOperation from "./components/tableOperation";
import { useTableConfig } from "./hooks/useTableConfig";
import { useDictColumns } from "./hooks/useDictColumns";
import { usePagination } from "./hooks/usePagination";
import {
  useGridEventListeners,
  useGridAttrs,
} from "./hooks/useGridEventListeners";
import { useAppStore } from "@/shared/hooks/useAppConfig";

const appStore = useAppStore();
const injectedPageData: pageDataType = inject("pageData", null);

// 如果没有注入 pageData，创建默认值（独立使用模式）
const props = defineProps<{
  columns?: any[];
  data?: any[];
  loading?: boolean;
}>();

const defaultPageData = computed(() => ({
  params: { pageNum: 1, pageSize: 15 },
  total: 0,
  checkTableData: [],
  showSearch: true,
  columnsConfig: props.columns || [],
  tableOptions: {
    loading: props.loading || false,
    columns: props.columns || [],
    data: props.data || [],
    border: true,
    stripe: true,
    columnConfig: { resizable: true },
    toolbarConfig: { custom: true },
  },
  paginationConfig: {
    pageSizes: [10, 15, 20, 30, 50, 100],
    size: "default" as const,
  },
}));

const pageData: pageDataType = injectedPageData || defaultPageData.value;
const searchDataSuccessCallback = inject("searchDataSuccessCallback", null);
const emit = defineEmits<{
  (event: "checkbox", records: unknown[]): void;
  (event: "getData"): void;
  (event: string, ...args: any[]): void;
}>();
const formItemSize = inject<"small" | "default" | "large" | "">(
  "formItemSize",
  "default"
);

async function setTableHeight() {
  await appStore.setTableHeight();
  await appStore.setTableWidth();
}

onMounted(async () => {
  await setTableHeight();
});

const slots = useSlots();
const gridRef = ref();
const { permissions } = useUserStore();

// 权限检查方法
const checkPermission = (perms?: string[]) => {
  if (!perms?.length) return true;
  if (perms.length === 1 && perms[0] === "*:*:*") return true;
  return permissions.value.some(
    (permi) => permi === "*:*:*" || perms.includes(permi)
  );
};

// 表格配置
const { baseTableOptions, finalColumns } = useTableConfig(
  pageData,
  checkPermission,
  formItemSize
);
// 字典列处理
const { applyProcessedColumns } = useDictColumns(pageData);
// 分页处理
const { handlePageChange, handleSizeChange, getData } = usePagination(
  pageData,
  searchDataSuccessCallback
);

// 应用字典列处理
applyProcessedColumns();

// 表格操作按钮配置
const tableOperationConfig = computed(
  () => pageData.tableOptions?.tableOperationConfig ?? []
);

// 表格高度
const tableOptions = computed(() => {
  return {
    ...baseTableOptions.value,
    columns: finalColumns.value,
    height: appStore.tableHeight.value as number,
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
  $grid.reloadColumn();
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
const gridProps = computed((): any => ({
  ...tableOptions.value,
  ...gridAttrs.value,
}));

// 事件监听器
const { gridEventListeners } = useGridEventListeners(
  attrs,
  pageData,
  eventInterceptors,
  getData
);

defineExpose({ gridRef });
</script>

<style scoped>
:deep(.vxe-toolbar) {
  padding-top: 0;
}

:deep(.vxe-tools--operate) {
  margin-bottom: 10px;
}
</style>
