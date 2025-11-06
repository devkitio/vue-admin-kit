<!--
 * @Date: 2025-10-31 10:44:02
 * @LastEditTime: 2025-10-31 17:28:59
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/components/SelectChange.vue
 * @Description: 带搜索框的下拉选择组件
-->
<script lang="ts" setup name="SelectChange">
import { ref, inject, onMounted } from "vue";
const emit = defineEmits(["update:modelValue", "getLocalData"]);
import type { SelectChange, SelectComponentDictType } from "../types/index";
import type { pageDataType } from "@/Table/types";
import type { DictDataOption } from "@/shared/types/dict";
import { ElMessage } from "element-plus";

const pageData: pageDataType = inject("pageData")!;
const formItemSize = inject<"small" | "default" | "large" | "">("formItemSize");
const selectOptions = ref<DictDataOption[]>([]);
const radio = ref();
const searchQuery = ref("");
const loading = ref(false); // 远程搜索加载状态

const props = defineProps<{
  modelValue: any;
  placeholder?: string;
  options?: Array<{ label: string; value: any }>;
  item: SelectChange;
}>();

onMounted(() => {
  emit("getLocalData", (localData) => {
    props.item.mounted?.({
      pageData,
      formData: localData,
      radio,
      searchQuery,
      search,
    });
  });
});

async function search() {
  console.log("搜索内容:", searchQuery.value);

  if (!searchQuery.value) {
    ElMessage.warning("请输入搜索内容");
    return;
  }

  loading.value = true; // 开始加载
  const { CUSTOM_ADAPTERS } = await import("@/shared/utils/dictAdapters");
  const dictType = (
    "dictType" in props.item ? props.item.dictType : undefined
  ) as string | undefined;
  if (!dictType) {
    console.error("远程搜索需要配置 dictType");
    loading.value = false;
    return;
  }
  const adapter = CUSTOM_ADAPTERS[dictType];
  if (!adapter) {
    console.error(`未找到自定义适配器: ${dictType}`);
    return;
  }
  const params =
    typeof adapter.params === "function"
      ? adapter.params({ ...pageData, searchKey: searchQuery.value })
      : {};
  const res = await adapter.api(params);
  const transformed = adapter.transform(res);
  selectOptions.value = transformed;
  loading.value = false; // 结束加载
}

function radioChange(value: any) {
  const dictItem = selectOptions.value.find((item) => item.value === value);
  // emit('update:modelValue', String(dictItem.label || ''));

  emit("getLocalData", (localData) => {
    if (props.item.change && typeof props.item.change === "function") {
      props.item.change({ pageData, formData: localData, value, dictItem });
    }
  });
}
</script>

<template>
  <div w-full>
    <div flex>
      <el-input
        v-model="searchQuery"
        :placeholder="placeholder"
        @keydown.enter="search"
        :size="formItemSize || ''"
      ></el-input>
      <el-button ml-6 type="primary" @click="search">搜索</el-button>
    </div>

    <div v-loading="loading">
      <el-radio-group
        v-model="radio"
        class="vertical-radio-group"
        @change="radioChange"
      >
        <el-radio
          v-for="option in options.length ? options : selectOptions"
          :key="option.value"
          :label="option.value"
          :size="formItemSize || ''"
        >
          {{ option.label }}
        </el-radio>
      </el-radio-group>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.vertical-radio-group {
  display: block;
  padding: 16px 0 0;

  .el-radio {
    display: block; /* 每个单选占一行 */
    height: 32px;
    line-height: 32px;
  }
}
</style>
