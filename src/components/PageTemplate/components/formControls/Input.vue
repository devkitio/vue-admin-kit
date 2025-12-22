<!--
 * @Date: 2025-09-28 14:45:03
 * @LastEditTime: 2025-11-26 15:20:51
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/Input.vue
 * @Description: Input 组件
-->
<template>
  <el-input
    :model-value="modelValue"
    :placeholder="placeholder"
    clearable
    :size="formItemSize || ''"
    :readonly="item.readonly || false"
    @update:model-value="$emit('update:modelValue', $event)"
    @keyup.enter="$emit('enter')"
  >
    <template v-if="item.suffix" #suffix>
      <span v-if="!item.suffixType">{{ item.suffix }}</span>
      <component
        :is="item.suffix"
        v-else-if="item.suffixType === 'component'"
      />
      <i v-else-if="item.suffixType === 'icon'" :class="item.suffix"></i>
    </template>
  </el-input>
</template>

<script setup lang="ts">
import { ElInput } from "element-plus";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";
const formItemSize = useInjectedFormItemSize("");

defineProps({
  modelValue: {
    type: [String, Number],
    default: "",
  },
  placeholder: {
    type: String,
    default: "请输入",
  },
  item: {
    type: Object,
    default: () => ({}),
  },
});

defineEmits(["update:modelValue", "enter"]);
</script>
