<!--
 * @Date: 2025-11-06 09:20:41
 * @LastEditTime: 2025-12-10 09:27:15
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/Date.vue
 * @Description: 日期选择器
-->
<template>
  <el-date-picker
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    :type="resolvedType"
    :placeholder="placeholder || defaultPlaceholder"
    clearable
    :size="formItemSize || ''"
    style="width: 100%"
    :format="resolvedFormat"
    :value-format="resolvedValueFormat"
    :readonly="item?.readonly || false"
  />
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ElDatePicker } from "element-plus";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";

const formItemSize = useInjectedFormItemSize("");

// Element Plus DatePicker 支持的类型
type DatePickerType =
  | "date"
  | "year"
  | "years"
  | "month"
  | "months"
  | "dates"
  | "week"
  | "datetime"
  | "datetimerange"
  | "daterange"
  | "monthrange"
  | "yearrange";

const props = defineProps<{
  modelValue: any;
  placeholder?: string;
  dateType?: DatePickerType;
  format?: string;
  valueFormat?: string;
  item?: Record<string, any>;
}>();

defineEmits<{
  "update:modelValue": [value: any];
}>();

// 支持通过 item.dateType 或 props.dateType 指定日期类型
const resolvedType = computed(
  () => (props.item?.dateType || props.dateType || "date") as DatePickerType
);

// 根据类型选择默认 format
const resolvedFormat = computed(() => {
  if (props.format) return props.format;
  return resolvedType.value.includes("time")
    ? "YYYY-MM-DD HH:mm:ss"
    : "YYYY-MM-DD";
});

const resolvedValueFormat = computed(() => {
  if (props.valueFormat) return props.valueFormat;
  return resolvedType.value.includes("time")
    ? "YYYY-MM-DD HH:mm:ss"
    : "YYYY-MM-DD";
});

const defaultPlaceholder = computed(() =>
  resolvedType.value.includes("range") ? "请选择日期范围" : "请选择日期"
);
</script>
