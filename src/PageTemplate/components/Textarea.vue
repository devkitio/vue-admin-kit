<template>
  <el-input
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    :placeholder="placeholder"
    type="textarea"
    :rows="item?.rows || 4"
    :maxlength="maxlength"
    show-word-limit
    clearable
    :size="formItemSize || ''"
    :readonly="item?.readonly || false"
    :autosize="{ minRows: 5, maxRows: 9999 }"
  />
</template>

<script setup lang="ts">
import { inject } from "vue";

const formItemSize = inject<"small" | "default" | "large" | "">("formItemSize");

defineProps<{
  modelValue: any;
  placeholder?: string;
  maxlength?: number;
  item?: Record<string, any>;
}>();

defineEmits<{
  "update:modelValue": [value: any];
}>();
</script>
