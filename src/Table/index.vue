<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-25 10:53:48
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
          :formItemSize="resolvedFormItemSize"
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
  unref,
} from "vue";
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
import { useAppStore } from "@/store/modules/app";
import { usePermissionCheck } from "./hooks/usePermissionCheck";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";

const appStore = useAppStore();
const injectedPageData = inject<pageDataType>("pageData");
if (!injectedPageData) {
  throw new Error("[PageTemplate Table] pageData injection not found.");
}
if (!injectedPageData.params || !injectedPageData.paginationConfig) {
  throw new Error(
    "[PageTemplate Table] pageData injection is missing params or paginationConfig."
  );
}
type PageDataWithRequired = pageDataType & {
  params: NonNullable<pageDataType["params"]>;
  paginationConfig: NonNullable<pageDataType["paginationConfig"]>;
};
const pageData = injectedPageData as PageDataWithRequired;
const searchDataSuccessCallback = inject("searchDataSuccessCallback", () => {});
const emit = defineEmits<{
  (event: "checkbox", records: unknown[]): void;
  (event: "getData"): void;
  (event: string, ...args: any[]): void;
}>();
const formItemSize = useInjectedFormItemSize("");
const resolvedFormItemSize = computed(() => {
  const size = unref(formItemSize);
  if (size === "small" || size === "default" || size === "large") {
    return size;
  }
  return "";
});

async function setTableHeight() {
  await appStore.setTableHeight();
  await appStore.setTableWidth();
}

onMounted(async () => {
  await setTableHeight();
});

const slots = useSlots();
const gridRef = ref();
const { checkPermission } = usePermissionCheck();

// 字典列处理
const { processedColumns } = useDictColumns(pageData);

// 表格配置
const { baseTableOptions, finalColumns } = useTableConfig(
  pageData,
  checkPermission,
  unref(resolvedFormItemSize),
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

// 表格高度
const tableOptions = computed(() => {
  return {
    ...baseTableOptions.value,
    columns: finalColumns.value,
    height: unref(appStore.tableHeight),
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
async function reloadColumn() {
  const $grid = gridRef.value;
  if (!$grid) {
    console.error("没有获取到表格实例");
    return;
  }

  // 使用 refreshColumn 重新计算列配置，避免清空现有数据
  if ($grid.refreshColumn) {
    await $grid.refreshColumn(true);
  } else if ($grid.reloadColumn) {
    await $grid.reloadColumn(finalColumns.value || []);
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

<style scoped>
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
