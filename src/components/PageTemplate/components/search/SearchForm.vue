<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-17 11:22:54
 * @FilePath: /PageTemplate/src/components/PageTemplate/components/search/SearchForm.vue
 * @Description: 搜索表单组件
-->
<template>
  <div class="search-form">
    <!-- <el-card shadow="hover"> -->
    <slot name="search">
      <!-- 数据驱动搜索 -->
      <template v-if="searchConfig?.length">
        <div flex gap-5 pb-3>
          <div flex-1>
            <el-row :gutter="searchOptions.gutter || 40">
              <el-col
                v-for="(item, index) in primarySearchItems"
                :key="item.prop ?? index"
                flex
                items-center
                :span="item.span || 8"
              >
                <div flex w-full items-center>
                  <div
                    :style="getLabelStyle(item)"
                    class="search-form__label"
                    text-3.5
                  >
                    {{ item.label }}：
                  </div>
                  <component
                    :is="getComponent(item.type)"
                    v-bind="getComponentProps(item)"
                    v-on="getComponentEvents(item)"
                  />
                </div>
              </el-col>
            </el-row>
          </div>

          <div id="search-form-el" flex items-center>
            <el-button
              :size="formItemSize"
              type="primary"
              icon="Search"
              @click="handleSearch"
              >搜索</el-button
            >
            <el-button :size="formItemSize" icon="Refresh" @click="handleReset"
              >重置</el-button
            >
            <div
              v-if="extraSearchItems.length"
              flex
              items-center
              justify-center
              cursor-pointer
              ml-6
              w-15
              class="admin-kit-more-text-color"
              @click="moreSearch"
            >
              <span text-3.6>{{ !showMoreSearch ? "展开" : "收起" }}</span>
              <el-icon
                v-if="showMoreSearch"
                style="margin-left: 6px"
                color="var(--el-color-primary)"
                size="16"
              >
                <ArrowUpBold />
              </el-icon>
              <el-icon
                v-else
                style="margin-left: 6px"
                color="var(--el-color-primary)"
                size="16"
              >
                <ArrowDownBold />
              </el-icon>
            </div>
          </div>
        </div>
        <div
          v-if="extraSearchItems.length"
          v-show="showMoreSearch"
          flex
          gap-5
          mt-1
          class="expand-content"
        >
          <div flex-1>
            <el-row :gutter="searchOptions.gutter || 40">
              <el-col
                v-for="(item, index) in extraSearchItems"
                :key="item.prop ?? index"
                flex
                items-center
                :span="item.span || 8"
              >
                <div flex w-full items-center pb-3>
                  <div
                    :style="getLabelStyle(item)"
                    class="search-form__label"
                    text-3.5
                  >
                    {{ item.label }}：
                  </div>
                  <component
                    :is="getComponent(item.type)"
                    v-bind="getComponentProps(item)"
                    v-on="getComponentEvents(item)"
                  />
                </div>
              </el-col>
            </el-row>
          </div>
          <div :style="{ width: searchButtonElWidth + 'px' }"></div>
        </div>
      </template>
    </slot>
    <!-- </el-card> -->
  </div>
</template>

<script lang="ts" setup>
import { ref, inject, computed, onMounted, nextTick } from "vue";
import { ElRow, ElCol, ElButton, ElIcon } from "element-plus";
import type { pageDataType, SearchConfigItem, ConfigOptions } from "@/types";
import { getComponent } from "../../utils/componentMap";
import { useTableHeight } from "@/shared/hooks/useTableHeight";
const props = defineProps<{
  searchConfig?: SearchConfigItem[];
  searchOptions: ConfigOptions;
  formItemSize?: "small" | "default" | "large" | "";
}>();

const emit = defineEmits(["search", "reset", "setTableHeight"]);
const showMoreSearch = ref(false);
const pageData: pageDataType = inject("pageData")!;
const initialParams = JSON.parse(JSON.stringify(pageData?.params || {})); // 初始参数
const searchButtonElWidth = ref(0); // 搜索按钮宽度

const updateSearchButtonWidth = () => {
  const searchButtonWidth =
    (document.getElementById("search-form-el") as HTMLElement)?.offsetWidth ||
    0;
  searchButtonElWidth.value = searchButtonWidth;
};

onMounted(async () => {
  await nextTick();
  updateSearchButtonWidth();
});

// 兼容点号路径与括号路径：如 a.b 或 a[0].b
const normalizePath = (path: string) => path.replace(/\[(\w+)\]/g, ".$1");
const getByPath = (obj: any, path?: string) => {
  if (!obj || !path) return undefined;
  const keys = normalizePath(path).split(".").filter(Boolean);
  return keys.reduce(
    (prev, key) => (prev == null ? undefined : prev[key]),
    obj
  );
};
const setByPath = (obj: any, path: string, value: any) => {
  const keys = normalizePath(path).split(".").filter(Boolean);
  let cur = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (cur[k] == null || typeof cur[k] !== "object") cur[k] = {};
    cur = cur[k];
  }
  cur[keys[keys.length - 1]] = value;
};

// 判断是否显示
function isShowSearchItem(item: SearchConfigItem) {
  if (!item.show) return true;
  if (typeof item.show === "function") {
    return item.show(pageData?.params ?? {});
  }
  return !!item.show;
}

// 过滤显示的搜索项
const visibleSearchItems = computed(() => {
  const config = props.searchConfig || [];
  return config.filter((item: SearchConfigItem) => isShowSearchItem(item));
});

// 筛选出主搜索项
const primarySearchItems = computed(() => {
  const array: SearchConfigItem[] = [];
  let cont = 0;
  visibleSearchItems.value.forEach((item: SearchConfigItem) => {
    if (cont < 24) {
      cont += item.span || 8;
      array.push(item);
    }
  });
  return array;
});
const extraSearchItems = computed(() =>
  visibleSearchItems.value.slice(primarySearchItems.value.length)
);

// 格式化 label-width
const formatLabelWidth = (width: string | number): string => {
  if (typeof width === "number") {
    return `${width}px`;
  }
  return width;
};

const getLabelStyle = (item?: SearchConfigItem) => {
  const labelWidth = (item?.label?.length ?? 0) * 15 + 20;
  // 单个设置宽度 > 全局设置宽度 > 计算宽度
  const rawWidth =
    item?.labelWidth || props.searchOptions.labelWidth || labelWidth;
  const width = formatLabelWidth(rawWidth);
  return {
    width,
    minWidth: width,
    flex: `0 0 ${width}`,
  };
};

// 获取组件属性
const getComponentProps = (item: SearchConfigItem) => {
  const baseProps = {
    modelValue: getSelectValue(item),
    placeholder: getComponentPlaceholder(item),
    options: "options" in item && item.options ? item.options : [],
    item,
  };

  return baseProps;
};

// 获取组件事件
const getComponentEvents = (item: SearchConfigItem) => {
  return {
    "update:modelValue": (value: any) => {
      if (!pageData?.params) return;
      if (!item.prop) return;
      setByPath(pageData.params, item.prop as string, value);
    },
  };
};

// 获取组件占位符
const getComponentPlaceholder = (item: SearchConfigItem) => {
  if (item.placeholder) {
    return item.placeholder;
  }
  switch (item.type) {
    case "select":
      return `请选择${item.label}`;
    case "date":
      return `请选择${item.label}`;
    default:
      return `请输入${item.label}`;
  }
};

// 获取表单值
const getSelectValue = (item: SearchConfigItem) => {
  if (!pageData?.params) return "";
  if (!item.prop) return "";
  const val = getByPath(pageData.params, item.prop as string);
  return val ?? "";
};

// 搜索
const handleSearch = () => {
  emit("search");
};

// 重置
const handleReset = () => {
  const params = pageData?.params;
  if (params) {
    Object.keys(params).forEach((key) => {
      if (initialParams[key] !== undefined) {
        params[key] = initialParams[key];
      } else {
        params[key] = "";
      }
    });
  }
  emit("reset");
};

// 获取表格高度管理
const { preCalculateHeight } = useTableHeight();

/**
 * 获取元素的完整高度（包含 margin）
 */
function getFullHeight(element: HTMLElement): number {
  const style = window.getComputedStyle(element);
  const marginTop = parseFloat(style.marginTop) || 0;
  const marginBottom = parseFloat(style.marginBottom) || 0;
  return element.offsetHeight + marginTop + marginBottom;
}

// 展开收起
async function moreSearch() {
  const isExpanding = !showMoreSearch.value;

  if (isExpanding) {
    // 展开前：先获取展开区域的高度，预计算新的表格高度
    const expandContent = document.querySelector(
      ".expand-content"
    ) as HTMLElement;

    if (expandContent) {
      // 临时显示以获取高度（包含 margin）
      const originalDisplay = expandContent.style.display;
      expandContent.style.visibility = "hidden";
      expandContent.style.display = "flex";
      const expandHeight = getFullHeight(expandContent);
      expandContent.style.display = originalDisplay;
      expandContent.style.visibility = "";

      // 同步预设表格高度（减少展开区域的高度）
      preCalculateHeight(expandHeight);
    }
  } else {
    // 收起前：预计算收起后的表格高度（包含 margin）
    const expandContent = document.querySelector(
      ".expand-content"
    ) as HTMLElement;
    if (expandContent) {
      const expandHeight = getFullHeight(expandContent);
      // 同步预设表格高度（增加展开区域的高度）
      preCalculateHeight(-expandHeight);
    }
  }

  // 切换展开状态
  showMoreSearch.value = !showMoreSearch.value;
  await nextTick();
  updateSearchButtonWidth();
}
</script>

<style scoped>
.search-form {
  margin-bottom: 10px;
}

.search-form__label {
  white-space: nowrap;
}

.admin-kit-more-text-color {
  color: var(--el-color-primary);
}
</style>
