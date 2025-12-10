<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-04 14:27:53
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/components/Radio.vue
 * @Description: 单选按钮组件
-->
<template>
  <el-radio-group
    :disabled="disabled || item?.disabled || false"
    v-model="localValue"
    :size="formItemSize || ''"
  >
    <el-radio-button
      v-for="option in options"
      :key="option.value"
      :value="option.value"
    >
      {{ option.label }}
    </el-radio-button>
  </el-radio-group>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { ElRadioGroup, ElRadioButton } from "element-plus";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";
const formItemSize = useInjectedFormItemSize("");

const props = defineProps<{
  modelValue: any;
  placeholder?: string;
  options?: Array<{ label: string; value: any }>;
  loading?: boolean;
  item?: Record<string, any>;
  // 外层传入禁用态（包含编辑态禁用）
  disabled?: boolean;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: any];
}>();

const localValue = computed({
  get() {
    const opts = props.options || [];
    const firstVal = opts.find((o) => o && o.value !== undefined)?.value;
    const mv = props.modelValue;

    const toBool = (v: any) => {
      if (typeof v === "boolean") return v;
      if (v === "1" || v === 1 || v === "true") return true;
      if (v === "0" || v === 0 || v === "false") return false;
      return v as boolean;
    };

    switch (typeof firstVal) {
      case "string":
        return mv == null ? mv : String(mv);
      case "number":
        if (mv === "" || mv == null) return mv as any;
        if (typeof mv === "number") return mv;
        if (typeof mv === "string") {
          const n = Number(mv);
          return Number.isNaN(n) ? (mv as any) : n;
        }
        return mv as any;
      case "boolean":
        return toBool(mv) as any;
      default:
        return mv as any;
    }
  },
  set(val) {
    emit("update:modelValue", val);
  },
});
</script>
