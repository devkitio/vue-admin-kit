<script setup lang="ts">
import { computed } from 'vue';
import DOMPurify from 'dompurify';

interface Props {
  content: string;
}
const props = defineProps<Props>();

// 经过 DOMPurify 清理后的 HTML
const safeHtml = computed(() => DOMPurify.sanitize(props.content));
</script>

<template>
  <div v-html="safeHtml"></div>
</template>
