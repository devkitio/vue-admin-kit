<!--
 * @Date: 2025-11-06 09:20:41
 * @LastEditTime: 2025-11-10 15:00:56
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/components/formControls/SafeHtml.vue
 * @Description: 安全渲染 HTML 字符串，防止 XSS 攻击
-->
<script setup lang="ts">
import { computed } from "vue";
import DOMPurify from "dompurify";

interface Props {
  content: string;
}
const props = defineProps<Props>();

// 经过 DOMPurify 清理后的 HTML
const safeHtml = computed(() => DOMPurify.sanitize(props.content));
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div v-html="safeHtml"></div>
</template>
