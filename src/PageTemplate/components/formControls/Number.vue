<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-27 10:42:56
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/Number.vue
 * @Description: 数字输入框组件
-->
<template>
  <el-input-number
    :model-value="Number(modelValue)"
    @update:model-value="$emit('update:modelValue', $event)"
    :placeholder="placeholder"
    :min="item.min"
    :max="item.max"
    :step="item.step"
    clearable
    :size="formItemSize || ''"
    :style="{ width: item.width || '100%' }"
    :step-strictly="item.stepStrictly"
    :readonly="item?.readonly || false"
    controls-position="right"
    align="left"
    :controls="false"
  >
    <template #suffix>
      <span>{{ item.suffix }}</span>
    </template>
  </el-input-number>
</template>

<script setup lang="ts">
import { ElInputNumber } from "element-plus";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";

const formItemSize = useInjectedFormItemSize("");

defineProps<{
  modelValue: any;
  placeholder?: string;
  item: any;
}>();

defineEmits<{
  "update:modelValue": [value: any];
}>();
</script>
