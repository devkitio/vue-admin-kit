<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-05 17:28:14
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/components/Number.vue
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
import { inject } from 'vue';

const formItemSize = inject<'small' | 'default' | 'large' | ''>('formItemSize');

defineProps<{
  modelValue: any;
  placeholder?: string;
  item;
}>();

defineEmits<{
  'update:modelValue': [value: any];
}>();
</script>
