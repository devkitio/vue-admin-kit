<!--
 * @Date: 2025-09-28 14:45:03
 * @LastEditTime: 2025-11-26 15:20:51
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/Input.vue
 * @Description: Input 组件
-->
<template>
  <el-input
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
    :placeholder="placeholder"
    clearable
    @keyup.enter="$emit('enter')"
    :size="formItemSize || ''"
    :readonly="item.readonly || false"
  >
    <template v-if="item.suffix" #suffix>
      <span v-if="!item.suffixType">{{ item.suffix }}</span>
      <component
        v-else-if="item.suffixType === 'component'"
        :is="item.suffix"
      />
      <i v-else-if="item.suffixType === 'icon'" :class="item.suffix"></i>
    </template>
  </el-input>
</template>

<script setup lang="ts">
import { ElInput } from "element-plus";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";
const formItemSize = useInjectedFormItemSize("");

const props = defineProps({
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

const emit = defineEmits(["update:modelValue", "enter"]);
</script>
