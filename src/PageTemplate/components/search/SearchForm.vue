<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-25 14:49:00
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/search/SearchForm.vue
 * @Description: 搜索表单组件
-->
<template>
  <div class="search-form" v-show="pageData.showSearch">
    <!-- <el-card shadow="hover"> -->
    <slot name="search">
      <!-- 数据驱动搜索 -->
      <template v-if="searchConfig?.length">
        <div flex gap-5 pb-3>
          <div flex-1>
            <el-row :gutter="searchOptions?.gutter || 40">
              <el-col
                v-for="(item, index) in primarySearchItems"
                :key="item.prop ?? index"
                :span="item.span || 8"
              >
                <div flex w-full items-center>
                  <div
                    :style="{
                      width: formatLabelWidth(
                        searchOptions?.labelWidth || '120px'
                      ),
                    }"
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

          <div flex items-center id="search-form-el">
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
              flex
              items-center
              justify-center
              cursor-pointer
              ml-6
              w-15
              v-if="extraSearchItems.length"
              class="text-[#F59A23]"
              @click="moreSearch"
            >
              <span text-3.6>{{ !showMoreSearch ? "展开" : "收起" }}</span>
              <el-icon
                style="margin-left: 6px"
                color="#F59A23"
                size="16"
                v-if="showMoreSearch"
              >
                <ArrowUpBold />
              </el-icon>
              <el-icon
                style="margin-left: 6px"
                color="#F59A23"
                size="16"
                v-else
              >
                <ArrowDownBold />
              </el-icon>
            </div>
          </div>
        </div>
        <div
          flex
          gap-5
          mt-1
          v-if="extraSearchItems.length"
          v-show="showMoreSearch"
          class="expand-content"
        >
          <div flex-1>
            <el-row :gutter="searchOptions.gutter || 40">
              <el-col
                flex
                items-center
                v-for="(item, index) in extraSearchItems"
                :key="item.prop ?? index"
                :span="item.span || 8"
              >
                <div flex w-full items-center pb-3>
                  <div
                    :style="{
                      width: formatLabelWidth(
                        searchOptions.labelWidth || '120px'
                      ),
                    }"
                    text-3.6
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
import { ref, inject, computed, onMounted, nextTick, watch } from "vue";
import type { pageDataType } from "@/Table/types";
import type { SearchConfigItem } from "../../types/index";
import { getComponent } from "../../utils/componentMap";
import { ConfigOptions } from "@/shared/hooks/usePage";
import { useAppStore } from "@/store/modules/app";
import {
  createFieldAccessor,
  resolvePlaceholder,
} from "../../utils/dynamicField";

const appStore = useAppStore();

const props = defineProps<{
  searchConfig?: SearchConfigItem[];
  searchOptions: ConfigOptions;
  formItemSize?: "small" | "default" | "large" | "";
}>();

const emit = defineEmits(["search", "reset", "setTableHeight"]);
const showMoreSearch = ref(false);
const pageData: pageDataType = inject("pageData");
const initialParams = JSON.parse(JSON.stringify(pageData?.params || {})); // 初始参数
const searchButtonElWidth = ref(0); // 搜索按钮宽度

onMounted(async () => {
  const searchButtonWidth =
    (document.getElementById("search-form-el") as HTMLElement)?.offsetWidth ||
    0;
  searchButtonElWidth.value = searchButtonWidth;
});

const fieldAccessor = createFieldAccessor(() => pageData?.params);

if (import.meta.env.DEV) {
  watch(
    () => props.searchConfig,
    (config) => {
      config?.forEach((item, index) => {
        if (!item.prop && item.type !== "line") {
          console.warn(
            `[PageTemplate][SearchForm] 第 ${
              index + 1
            } 项缺少 prop 字段，将无法实现双向绑定。`,
            item
          );
        }
      });
    },
    { immediate: true, deep: true }
  );
}

// 判断是否显示
function isShowSearchItem(item: SearchConfigItem) {
  if (!item.show) return true;
  if (typeof item.show === "function") {
    return item.show(pageData?.params);
  }
  return !!item.show;
}

// 过滤显示的搜索项
const visibleSearchItems = computed(() => {
  const config = props.searchConfig || [];
  return config.filter((item) => isShowSearchItem(item));
});

// 筛选出主搜索项
const primarySearchItems = computed(() => {
  const array = [];
  let cont = 0;
  visibleSearchItems.value.forEach((item, index) => {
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

// 获取组件属性
const getComponentProps = (item: SearchConfigItem) => ({
  modelValue: item.prop ? fieldAccessor.get(item.prop as string) ?? "" : "",
  placeholder: resolvePlaceholder(item),
  options: "options" in item && item.options ? item.options : [],
  item,
});

// 获取组件事件
const getComponentEvents = (item: SearchConfigItem) => {
  return {
    "update:modelValue": (value: any) => {
      if (!pageData?.params || !item.prop) return;
      fieldAccessor.set(item.prop as string, value);
    },
  };
};

// 搜索
const handleSearch = () => {
  emit("search");
};

// 重置
const handleReset = () => {
  if (pageData?.params) {
    Object.keys(pageData.params).forEach((key) => {
      if (initialParams[key] !== undefined) {
        pageData.params[key] = initialParams[key];
      } else {
        pageData.params[key] = "";
      }
    });
  }
  emit("reset");
};

// 更多搜索
async function moreSearch() {
  showMoreSearch.value = !showMoreSearch.value;
  await nextTick();
  await appStore.setTableHeight();
  await appStore.setTableWidth();
  emit("setTableHeight");
}
</script>

<style scoped>
.search-form {
  margin-bottom: 10px;
}
</style>
