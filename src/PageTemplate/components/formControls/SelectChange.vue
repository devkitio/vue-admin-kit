<!--
 * @Date: 2025-10-31 10:44:02
 * @LastEditTime: 2025-11-27 10:44:33
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/SelectChange.vue
 * @Description: 带搜索框的下拉选择组件
-->
<script lang="ts" setup name="SelectChange">
const emit = defineEmits(["update:modelValue", "getLocalData"]);
import type { SelectChange, SelectComponentDictType } from "../../types/index";
import type { pageDataType } from "@/Table/types";
import type { DictDataOption } from "@/shared/types/dict";
import {
  ElMessage,
  ElInput,
  ElButton,
  ElRadioGroup,
  ElRadio,
  ElLoading,
} from "element-plus";
import { getCustomAdapter } from "@/shared/utils/dictAdapters";

// 注册 v-loading 指令
const vLoading = ElLoading.directive;
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";
import { ref, inject, onMounted, computed } from "vue";

const injectedPageData = inject<pageDataType>("pageData");
if (!injectedPageData) {
  throw new Error("[PageTemplate SelectChange] pageData injection not found.");
}
const pageData = injectedPageData;
const formItemSize = useInjectedFormItemSize("");
const selectOptions = ref<DictDataOption[]>([]);
const radio = ref();
const searchQuery = ref("");
const loading = ref(false); // 远程搜索加载状态
const renderOptions = computed<DictDataOption[]>(() => {
  if (Array.isArray(props.options) && props.options.length > 0) {
    return props.options as DictDataOption[];
  }
  return selectOptions.value;
});

const props = defineProps<{
  modelValue: any;
  placeholder?: string;
  options?: Array<{ label: string; value: any }>;
  item: SelectChange;
}>();

onMounted(() => {
  emit("getLocalData", (localData: any) => {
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
  const dictType = (
    "dictType" in props.item ? props.item.dictType : undefined
  ) as string | undefined;
  if (!dictType) {
    console.error("远程搜索需要配置 dictType");
    loading.value = false;
    return;
  }
  const adapter = getCustomAdapter(dictType);
  if (!adapter) {
    console.error(`未找到自定义适配器: ${dictType}`);
    loading.value = false;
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
  const dictItem = renderOptions.value.find((item) => item.value === value);
  if (!dictItem) return;
  // emit('update:modelValue', String(dictItem.label || ''));

  emit("getLocalData", (localData: any) => {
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
          v-for="option in renderOptions"
          :key="option.value"
          :value="option.value"
          :size="formItemSize || ''"
        >
          {{ option.label }}
        </el-radio>
      </el-radio-group>
    </div>
  </div>
</template>

<style scoped>
.vertical-radio-group {
  display: block;
  padding: 16px 0 0;
}

.vertical-radio-group .el-radio {
  display: block;
  height: 32px;
  line-height: 32px;
}
</style>
