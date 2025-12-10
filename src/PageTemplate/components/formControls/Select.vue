<!--
 * @Date: 2025-10-16 15:55:55
 * @LastEditTime: 2025-12-10 13:40:15
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/Select.vue
 * @Description: 下拉选择组件
-->
<template>
  <el-select
    v-model="formatterValue"
    :placeholder="placeholder"
    clearable
    :filterable="item.filterable || false"
    :remote="item.remote || false"
    :remote-method="remoteMethod"
    :size="formItemSize || ''"
    :multiple="item.multiple || false"
    :readonly="item?.readonly || false"
    :loading="loading"
    remote-show-suffix
    @change="selectChange"
  >
    <el-option
      v-for="option in selectOptions"
      :key="option.value"
      :label="option.label"
      :value="option.value"
    />
  </el-select>
</template>

<script setup lang="ts">
import { ref, watchEffect, inject, computed, onUnmounted } from "vue";
import { ElSelect, ElOption } from "element-plus";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";
import type { SelectType, SelectComponentDictType } from "../../types/index";
import { useDictReactive } from "@/shared/hooks/useDict";
import type { DictDataOption } from "@/shared/types/dict";
import type { pageDataType } from "@/Table/types";
import { getCustomAdapter } from "@/shared/utils/dictAdapters";

const formItemSize = useInjectedFormItemSize("");
const pageData = inject<pageDataType>("pageData");
const emit = defineEmits(["update:modelValue", "getLocalData"]);
const loading = ref(false); // 远程搜索加载状态

const props = defineProps<{
  modelValue: any;
  placeholder?: string;
  options?: Array<{ label: string; value: any }>;
  item: SelectType;
}>();

// 适配多选行为逗号分隔字符串
const formatterValue = computed({
  get() {
    if (props.item.multiple) {
      if (Array.isArray(props.modelValue)) {
        return props.modelValue;
      }
      if (typeof props.modelValue === "string") {
        const parts = props.modelValue
          .split(",")
          .map((v: string) => v.trim())
          .filter((v: string) => v !== "");
        return parts;
      }
      return [];
    }
    return String(props.modelValue || "");
  },
  set(val) {
    if (props.item.multiple) {
      const valueArray = Array.isArray(val) ? (val as string[]) : [];
      emit("update:modelValue", valueArray.length ? valueArray.join(",") : "");
      return;
    }
    emit("update:modelValue", String(val || ""));
  },
});

const selectOptions = ref<DictDataOption[]>([]);

// 停止监听的函数
let stopWatcher: (() => void) | null = null;

// 设置了 options 优先使用 options
if (props.options && props.options.length) {
  selectOptions.value = props.options;
} else if (props.item.remote && props.item.remoteParam) {
  // 远程搜索
} else if (
  "dictType" in props.item &&
  (props.item as SelectComponentDictType).dictType
) {
  // 正常的字典数据加载
  const currentDictType = (props.item as SelectComponentDictType).dictType;
  const { dictData, loaded } = useDictReactive(currentDictType);
  stopWatcher = watchEffect(() => {
    if (loaded.value[currentDictType] && dictData.value[currentDictType]) {
      const data = dictData.value[currentDictType];
      if (data && data.length > 0 && selectOptions.value.length === 0) {
        selectOptions.value = [...data];
        // 数据加载完成后停止监听
        if (stopWatcher) {
          stopWatcher();
          stopWatcher = null;
        }
      }
    }
  });
}

/**
 * 远程搜索方法
 * @param query 搜索关键词
 */

async function remoteMethod(query: string) {
  if (!query) {
    selectOptions.value = [];
    return;
  }

  if (!props.item.remote || !props.item.remoteParam) {
    console.error("远程搜索需要配置 remote 和 remoteParam");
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
      ? adapter.params({ ...pageData, searchKey: query })
      : {};
  const res = await adapter.api(params);
  const transformed = adapter.transform(res);
  selectOptions.value = transformed;
  loading.value = false; // 结束加载
}
/**
 * 选择变化回调
 * @param value 选择的值
 */
function selectChange(value: string) {
  const dictItem = selectOptions.value.find((option) => option.value === value);
  emit("getLocalData", (localData: Record<string, any>) => {
    if (
      props.item.change &&
      typeof props.item.change === "function" &&
      dictItem
    ) {
      props.item.change({
        pageData: pageData!,
        formData: localData,
        value,
        dictItem,
      });
    }
  });
}

onUnmounted(() => {
  if (stopWatcher) {
    stopWatcher();
  }
});
</script>
