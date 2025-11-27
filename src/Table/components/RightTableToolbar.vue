<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-26 15:24:42
 * @FilePath: /ruoyi/PageTemplate/src/Table/components/RightTableToolbar.vue
 * @Description: 右侧工具栏
-->
<template>
  <div flex items-center>
    <div flex gap-4 pr-4>
      <tableOperation
        :tableOperationConfig="squareButton"
        :formItemSize="formItemSize"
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

    <div class="align-wrapper mx-2" ref="alignWrapperRef">
      <el-tooltip class="item" effect="dark" content="对齐方式" placement="top">
        <el-button circle icon="Operation" @click="toggleAlignDropdown" />
      </el-tooltip>
      <transition name="fade">
        <div v-if="alignDropdownVisible" class="align-dropdown" @click.stop>
          <div flex justify-center>
            <el-segmented
              v-model="tableAlignValue"
              :options="[
                { name: '居左', value: 'left' },
                { name: '居中', value: 'center' },
                { name: '居右', value: 'right' },
              ]"
              :props="{
                label: 'name',
                value: 'value',
              }"
              size="default"
              @change="changeSegmented"
            />
          </div>
          <!-- <div class="align-actions mt-4">
            <el-button size="small" type="primary" @click="confirmAlign">确认</el-button>
          </div> -->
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
      <el-button
        circle
        :icon="item.icon"
        @click="item.onClick ? item.onClick(pageData) : undefined"
      />
    </el-tooltip>

    <div w-10px></div>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, computed, inject } from "vue";
import { pageDataType } from "../types";
import { checkPagePermi } from "@/shared/utils/permission";
import tableOperation from "./tableOperation";
import { useAppStore } from "@/store/modules/app";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";

const emits = defineEmits(["queryTable", "setTableHeight", "reloadColumn"]);
const injectedPageData = inject<pageDataType>("pageData");
if (!injectedPageData) {
  throw new Error(
    "[PageTemplate RightTableToolbar] pageData injection not found."
  );
}
const pageData = injectedPageData;
const tableOperationConfig = computed(
  () => pageData.tableOptions?.tableOperationConfig ?? []
);
const formItemSize = useInjectedFormItemSize("");
const alignDropdownVisible = ref(false);
const alignWrapperRef = ref<HTMLElement | null>(null);
const appStore = useAppStore();
const tableAlignValue = computed({
  get: () => {
    const align = (appStore as any).tableAlign;
    if (align && typeof align === "object" && "value" in align) {
      return align.value ?? "center";
    }
    return (align ?? "center") as string;
  },
  set: (val: string) => {
    const align = (appStore as any).tableAlign;
    if (align && typeof align === "object" && "value" in align) {
      align.value = val;
    } else {
      (appStore as any).tableAlign = val;
    }
  },
});

function toggleSearch() {
  pageData.showSearch = !pageData.showSearch;
  emits("setTableHeight");
}

function refresh() {
  emits("queryTable");
  emits("setTableHeight");
}

function toggleAlignDropdown() {
  alignDropdownVisible.value = !alignDropdownVisible.value;
}

function confirmAlign() {
  alignDropdownVisible.value = false;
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
    .filter((item) => checkPagePermi(item.hasPermi)) // 权限过滤
    .filter((item) => item.fixed && item.fixed == "right") // 只显示右侧按钮
    .filter((item) => !item.type)
    .filter((item) =>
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
    .filter((item) => item.fixed && item.fixed == "right") // 只显示右侧按钮
    .filter((item) => item.type);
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
function changeSegmented(value: string) {
  emits("reloadColumn");
}
</script>

<style scoped>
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

.align-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 190px;
  padding: 12px;
  background-color: #fff;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12);
  z-index: 999;
}

.align-title {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  margin-bottom: 12px;
}

.align-actions {
  display: flex;
  justify-content: flex-end;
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
