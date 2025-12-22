<!--
 * @Date: 2025-11-06 09:20:41
 * @LastEditTime: 2025-11-10 15:01:38
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/components/formControls/Time.vue
 * @Description: 时间选择器
-->
<template>
  <div class="time-field-container">
    <el-time-picker
      :model-value="modelValue"
      :placeholder="placeholder"
      :format="format"
      :value-format="valueFormat"
      :is-range="isRange"
      :range-separator="rangeSeparator"
      :start-placeholder="startPlaceholder"
      :end-placeholder="endPlaceholder"
      clearable
      :size="formItemSize || ''"
      :readonly="item?.readonly || false"
      @update:model-value="$emit('update:modelValue', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import { ElTimePicker } from "element-plus";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";
// Element Plus TimePicker 支持的格式
type TimeFormat = "HH:mm" | "HH:mm:ss" | "h:mm A" | "h:mm:ss A" | string;

defineProps<{
  modelValue: any;
  placeholder?: string;
  format?: TimeFormat;
  valueFormat?: TimeFormat;
  isRange?: boolean;
  rangeSeparator?: string;
  startPlaceholder?: string;
  endPlaceholder?: string;
  item?: Record<string, any>;
}>();

defineEmits<{
  "update:modelValue": [value: any];
}>();

const formItemSize = useInjectedFormItemSize("");
</script>

<style scoped>
.time-field-container {
  width: 100%;
}

.time-field-container :deep(.el-time-picker) {
  width: 100% !important;
}

.time-field-container :deep(.el-input) {
  width: 100% !important;
}

.time-field-container :deep(.el-date-editor) {
  width: 100% !important;
}
</style>
