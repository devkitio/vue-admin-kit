<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-16 15:45:40
 * @FilePath: /PageTemplate/src/components/Table/components/RightTableToolbar.vue
 * @Description: 右侧工具栏
-->
<template>
  <div flex items-center>
    <div flex gap-4 pr-4>
      <tableOperation
        :table-operation-config="squareButton"
        :form-item-size="formItemSize"
      ></tableOperation>
    </div>

    <el-tooltip
      v-if="isHasSearchData"
      class="item"
      effect="dark"
      :content="pageData.showSearch ? '隐藏搜索' : '显示搜索'"
      placement="top"
    >
      <el-button
        circle
        :icon="pageData.showSearch ? 'ArrowUpBold' : 'ArrowDownBold'"
        @click="toggleSearch()"
      />
    </el-tooltip>

    <el-tooltip class="item" effect="dark" content="刷新" placement="top">
      <el-button circle icon="Refresh" @click="refresh()" />
    </el-tooltip>

    <div ref="alignWrapperRef" class="align-wrapper mx-2">
      <el-tooltip class="item" effect="dark" content="表格配置" placement="top">
        <el-button circle icon="Operation" @click="toggleAlignDropdown" />
      </el-tooltip>
      <transition name="fade">
        <div v-if="alignDropdownVisible" class="config-dropdown" @click.stop>
          <div class="config-section">
            <div class="config-label">
              <el-icon><Rank /></el-icon>
              <span>对齐方式</span>
            </div>
            <el-segmented
              :model-value="String(appConfig.tableAlign.value)"
              :options="alignOptions"
              :props="{ label: 'name', value: 'value' }"
              size="default"
              @change="changeSegmented"
            />
          </div>
          <div class="config-section">
            <div class="config-label">
              <el-icon><Grid /></el-icon>
              <span>表格尺寸</span>
            </div>
            <el-segmented
              :model-value="String(appConfig.tableSize.value)"
              :options="sizeOptions"
              :props="{ label: 'name', value: 'value' }"
              size="default"
              @change="changeTableSize"
            />
          </div>
        </div>
      </transition>
    </div>

    <el-tooltip
      v-for="(item, index) in circularButton"
      :key="index"
      class="item"
      effect="dark"
      :content="item.title"
      placement="top"
    >
      <el-button circle :icon="item.icon" @click="item.onClick?.(pageData)" />
    </el-tooltip>

    <div w-10px></div>
  </div>
</template>

<script setup lang="ts">
import {
  onBeforeUnmount,
  onMounted,
  ref,
  computed,
  inject,
  nextTick,
} from "vue";
import { ElTooltip, ElButton, ElSegmented, ElIcon } from "element-plus";
import { Rank, Grid } from "@element-plus/icons-vue";
import type { pageDataType, OperateColumnBase } from "@/types";
import { usePermissionCheck } from "../hooks/usePermissionCheck";
import tableOperation from "./tableOperation";
import { usePackageAppConfig } from "@/shared/hooks/usePackageAppConfig";

const emits = defineEmits(["queryTable", "setTableHeight", "reloadColumn"]);
const pageData: pageDataType = inject("pageData")!;
const tableOperationConfig = computed(
  () => pageData.tableOptions?.tableOperationConfig ?? []
);
const formItemSize = inject<"small" | "default" | "large" | "">("formItemSize");
const alignDropdownVisible = ref(false);
const alignWrapperRef = ref<HTMLElement | null>(null);
const appConfig = usePackageAppConfig();
const { checkPermission } = usePermissionCheck();

// 配置选项
const alignOptions = [
  { name: "居左", value: "left" },
  { name: "居中", value: "center" },
  { name: "居右", value: "right" },
];
const sizeOptions = [
  { name: "大", value: "medium" },
  { name: "中", value: "small" },
  { name: "小", value: "mini" },
];

async function toggleSearch() {
  pageData.showSearch = !pageData.showSearch;
  await nextTick();
  emits("setTableHeight");
}

function refresh() {
  emits("queryTable");
  emits("setTableHeight");
}

function toggleAlignDropdown() {
  alignDropdownVisible.value = !alignDropdownVisible.value;
}

function handleDocumentClick(event: MouseEvent) {
  if (!alignDropdownVisible.value) return;
  const target = event.target as Node;
  if (alignWrapperRef.value && alignWrapperRef.value.contains(target)) return;
  alignDropdownVisible.value = false;
}

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleDocumentClick);
});

// 圆形按钮
const circularButton = computed(() => {
  return tableOperationConfig.value
    .filter((item: OperateColumnBase) => checkPermission(item.hasPermi)) // 权限过滤
    .filter((item: OperateColumnBase) => item.fixed && item.fixed == "right") // 只显示右侧按钮
    .filter((item: OperateColumnBase) => !item.type)
    .filter((item: OperateColumnBase) =>
      item.show
        ? typeof item.show === "function"
          ? item.show(pageData)
          : item.show
        : true
    );
});

// 方形按钮
const squareButton = computed(() => {
  return tableOperationConfig.value
    .filter((item: OperateColumnBase) => item.fixed && item.fixed == "right") // 只显示右侧按钮
    .filter((item: OperateColumnBase) => item.type);
});

// 是否有搜索条件
const isHasSearchData = computed(() => {
  if (!pageData.searchConfig) return false;
  if (
    "config" in pageData.searchConfig &&
    Array.isArray(pageData.searchConfig.config)
  ) {
    return pageData.searchConfig.config.length > 0;
  }
  return false;
});

//切换对齐方式加载列配置 避免操作列宽度异常
function changeSegmented(value: string | number | boolean) {
  if (value === "left" || value === "center" || value === "right") {
    nextTick(() => {
      appConfig.tableAlign.value = value;
    });
  }
  // emits("reloadColumn");
}

//设置表格尺寸
function changeTableSize(value: string | number | boolean) {
  if (value === "medium" || value === "small" || value === "mini") {
    nextTick(() => {
      appConfig.tableSize.value = value;
    });
  }
}
</script>

<style lang="scss" scoped>
:deep(.el-transfer__button) {
  border-radius: 50%;
  display: block;
  margin-left: 0px;
}

:deep(.el-transfer__button:first-child) {
  margin-bottom: 10px;
}

.my-el-transfer {
  text-align: center;
}

.tree-header {
  width: 100%;
  line-height: 24px;
  text-align: center;
  font-weight: bold;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 8px;
  margin-bottom: 10px;
}

.show-btn {
  margin-left: 12px;
}

.align-wrapper {
  position: relative;
}

.config-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 200px;
  padding: 16px;
  background-color: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 999;
}

.config-section {
  &:not(:last-child) {
    margin-bottom: 16px;
    padding-bottom: 16px;
    border-bottom: 1px dashed #ebeef5;
  }

  :deep(.el-segmented) {
    width: 100%;

    .el-segmented__group {
      width: 100%;
    }

    .el-segmented__item {
      flex: 1;
    }
  }
}

.config-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 10px;

  .el-icon {
    font-size: 14px;
    color: var(--el-color-primary);
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
