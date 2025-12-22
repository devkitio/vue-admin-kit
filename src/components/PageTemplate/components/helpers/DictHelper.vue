<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/components/helpers/DictHelper.vue
 * @Description: 字典转换组件
 *
 * 功能说明：
 * - 根据字典类型或选项数据，将字典值转换为对应的显示内容
 * - 支持三种显示模式：text（文本）、tag（标签）、switch（开关）
 * - 自动从 DictManager 加载字典数据，支持缓存
 *
 * 使用示例：
 * <DictHelper dictType="sys_normal_disable" :value="row.status" displayType="tag" />
 * <DictHelper :options="statusOptions" :value="row.status" displayType="text" />
 * <DictHelper dictType="sys_normal_disable" :value="row.status" displayType="switch" @change="handleChange" />
-->
<template>
  <div class="dict-helper">
    <!-- 字典标签 -->
    <template v-if="safeDisplayType === 'tag'">
      <dict-tag
        :options="finalOptions"
        :value="value !== undefined && value !== null ? value : ''"
      />
    </template>

    <!-- 字典开关 -->
    <template v-else-if="safeDisplayType === 'switch'">
      <el-switch
        v-model="switchValue"
        :active-value="activeValue"
        :inactive-value="inactiveValue"
        :disabled="disabled"
        @change="handleSwitchChange"
      />
    </template>

    <!-- 字典文本 -->
    <template v-else>
      {{ getLabel() }}
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from "vue";
import { ElSwitch } from "element-plus";
import DictTag from "@/shared/components/DictTag/index.vue";
import { getDictManager } from "@/shared/utils/DictManager";
import type { DictDataOption } from "@/types";

interface Props {
  // 字典数据
  options?: DictDataOption[];
  // 字典类型
  dictType?: string;
  // 当前值
  value: any;
  // 默认值
  defaultValue?: any;
  // 显示类型
  displayType?: "text" | "tag" | "switch" | (string & {});
  // switch模式配置
  activeValue?: any;
  inactiveValue?: any;
  disabled?: boolean;
  // 外部加载状态
  loading?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  displayType: "text",
  activeValue: "0",
  inactiveValue: "1",
  disabled: false,
  loading: false,
});

const emit = defineEmits<{
  change: [value: any, row: any];
}>();

// 字典数据状态
const dictData = ref<DictDataOption[]>([]);
const dictLoading = ref(false);
const dictError = ref<string | null>(null);
const dictManager = getDictManager();
let loadAbortController: AbortController | null = null;

// 组件实例缓存（保留用于调试或未来扩展）
const _componentInstanceKey = computed(() => {
  return `${props.dictType || "static"}_${props.displayType}_${
    props.activeValue
  }_${props.inactiveValue}`;
});

// switch双向绑定
const switchValue = ref(
  props.value !== undefined && props.value !== null
    ? props.value
    : props.inactiveValue
);

watch(
  () => props.value,
  (newVal) => {
    switchValue.value =
      newVal !== undefined && newVal !== null ? newVal : props.inactiveValue;
  },
  { immediate: true }
);

// 初始化字典数据
const initDictData = async () => {
  if (!props.dictType) {
    dictData.value = props.options || [];
    dictLoading.value = false;
    return;
  }

  // 优先使用传入的options
  if (props.options && props.options.length > 0) {
    dictData.value = props.options;
    dictLoading.value = false;
    applyDefaultValue();
    return;
  }

  try {
    dictLoading.value = true;
    dictError.value = null;

    // 取消进行中的加载
    if (loadAbortController) {
      loadAbortController.abort();
    }
    loadAbortController = new AbortController();

    // 检查缓存
    const existingDict = dictManager.get(props.dictType);
    if (existingDict && existingDict.length > 0) {
      dictData.value = existingDict;
      dictLoading.value = false;
      applyDefaultValue();
      return;
    }

    // 从网络加载
    const loadedDict = await dictManager.load(props.dictType);

    // 检查是否被取消
    if (loadAbortController?.signal.aborted) {
      return;
    }

    dictData.value = loadedDict;
    dictLoading.value = false;

    if (loadedDict.length > 0) {
      applyDefaultValue();
    } else {
      console.warn(`字典 ${props.dictType} 返回空数据`);
    }
  } catch (error) {
    if (loadAbortController?.signal.aborted) {
      return;
    }

    const errorMessage =
      error instanceof Error ? error.message : "字典加载失败";
    dictError.value = errorMessage;
    dictLoading.value = false;
    console.error(`字典 ${props.dictType} 加载失败:`, error);
  }
};

// 应用默认值
const applyDefaultValue = () => {
  if (
    props.defaultValue !== undefined &&
    (props.value === "" || props.value == null)
  ) {
    emit("change", props.defaultValue, props.value);
  }
};

// 监听dictType变化
watch(
  () => props.dictType,
  async (newDictType, oldDictType) => {
    if (newDictType !== oldDictType) {
      await initDictData();
    }
  }
);

// 监听options变化
watch(
  () => props.options,
  (newOptions) => {
    if (newOptions && Array.isArray(newOptions) && newOptions.length > 0) {
      dictData.value = newOptions;
      dictLoading.value = false;
    } else if (!props.dictType) {
      dictData.value = [];
    }
  },
  { immediate: true }
);

onMounted(async () => {
  await initDictData();
});

onUnmounted(() => {
  if (loadAbortController) {
    loadAbortController.abort();
    loadAbortController = null;
  }
});

// 获取最终选项数据
const finalOptions = computed(() => {
  if (dictLoading.value) {
    return [];
  }

  if (props.loading && (!props.options?.length || props.dictType)) {
    return [];
  }

  return props.options?.length ? props.options : dictData.value;
});

// 获取安全显示类型
const safeDisplayType = computed(() => {
  const validTypes = ["text", "tag", "switch"];
  return validTypes.includes(props.displayType || "")
    ? (props.displayType as "text" | "tag" | "switch")
    : "text";
});

// 获取字典标签
const getLabel = () => {
  if (dictLoading.value) {
    return "";
  }

  if (dictError.value) {
    return props.value !== undefined && props.value !== null ? props.value : "";
  }

  if (!finalOptions.value?.length) {
    return props.value !== undefined && props.value !== null ? props.value : "";
  }

  const option = finalOptions.value.find(
    (opt) => String(opt.value) === String(props.value)
  );
  return option
    ? option.label
    : props.value !== undefined && props.value !== null
    ? props.value
    : "";
};

// 处理开关变化
const handleSwitchChange = (value: any) => {
  emit("change", value, props.value);
};

// 暴露状态给父组件
defineExpose({
  isLoading: computed(() => dictLoading.value),
  error: computed(() => dictError.value),
  hasData: computed(() => finalOptions.value.length > 0),
  reload: initDictData,
});
</script>

<style scoped>
.dict-helper {
  display: inline-block;
}
</style>
