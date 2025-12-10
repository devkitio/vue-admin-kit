<!--
 * @Date: 2025-11-06 09:20:41
 * @LastEditTime: 2025-11-27 10:46:39
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/Textarea.vue
 * @Description: 多行文本输入框
-->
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
import { ElInput } from "element-plus";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";

const formItemSize = useInjectedFormItemSize("");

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
