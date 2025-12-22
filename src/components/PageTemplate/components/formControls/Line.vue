<!--
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-27 10:48:42
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/formControls/Line.vue
 * @Description: 线条组件
-->
<template>
  <div flex items-center justify-between>
    <div :style="item.style" class="text-3.8 pb-6 font-bold">
      {{ item.label }}
    </div>
    <el-button
      v-if="item.btnTitle"
      size="default"
      type="primary"
      @click="btnClick"
    >
      {{ item.btnTitle }}
    </el-button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps(["modelValue", "placeholder", "item"]);

const emit = defineEmits(["update:modelValue", "getLocalData"]);

function btnClick() {
  emit("getLocalData", (localData: any) => {
    if (props.item.btnClick) {
      props.item.btnClick({ formData: localData });
    }
  });
}
</script>
