<!--
 * @Date: 2025-10-11 17:39:09
 * @LastEditTime: 2025-10-16 16:40:26
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/components/Editor.vue
 * @Description: 富文本编辑器
-->
<script lang="ts" setup name="Editor">
import '@wangeditor/editor/dist/css/style.css';
import { onBeforeUnmount, ref, shallowRef, onMounted, computed, h } from 'vue';
import { Editor, Toolbar } from '@wangeditor/editor-for-vue';
import { IToolbarConfig } from '@wangeditor/editor';

const props = defineProps<{
  modelValue: any;
  placeholder?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: any];
}>();

const mode = 'simple';

const editorRef = shallowRef();

const valueHtml = computed({
  get: () => props.modelValue || '',
  set: (val) => {
    emit('update:modelValue', val);
  }
});
type InsertFnType = (url: string, alt: string, href: string) => void;

const toolbarConfig: Partial<IToolbarConfig> = {};
const editorConfig = { placeholder: props.placeholder || '请输入内容...', MENU_CONF: {} };
// editorConfig.MENU_CONF['uploadImage'] = {
//   server: '/api/upload',
//   fieldName: 'file',
//   customInsert(res: any, insertFn: InsertFnType) {
//     console.log('res', res);
//     // TS 语法
//     // customInsert(res, insertFn) {                  // JS 语法
//     // res 即服务端的返回结果
//     // 从 res 中找到 url alt href ，然后插入图片
//     // insertFn(url, alt, href);
//   }
// };

onBeforeUnmount(() => {
  const editor = editorRef.value;
  if (editor == null) return;
  editor.destroy();
});

const handleCreated = (editor) => {
  editorRef.value = editor; // 记录 editor 实例
};

// onMounted(() => {
//   setTimeout(() => {
//     console.log(editorRef.value.getAllMenuKeys());
//     console.log(editorRef.value.getConfig()); // 当前菜单排序和分组
//   }, 100);
// });
</script>

<template>
  <div class="editor-wrapper" w-full>
    <Toolbar class="editor-toolbar" :editor="editorRef" :defaultConfig="toolbarConfig" :mode="mode" />
    <Editor style="height: 400px; overflow-y: hidden" v-model="valueHtml" :defaultConfig="editorConfig" :mode="mode" @onCreated="handleCreated" />
  </div>
</template>

<style lang="scss" scoped>
.editor-wrapper {
  border: 1px solid #ccc;
}

.editor-toolbar {
  border-bottom: 1px solid #ccc;
}

.editor-main {
  height: 800px;
  overflow-y: hidden;
}

// .editor-wrapper :deep(.w-e-scroll),
// .editor-wrapper :deep(.w-e-text-container) {
//   min-height: 350px;
// }

// .editor-wrapper :deep(.w-e-text-placeholder) {
//   top: 6px;
// }
</style>
