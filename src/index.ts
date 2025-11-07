import type { App } from "vue";

// 导出组件
export { default as PageTemplate } from "./PageTemplate/index.vue";
export { default as Table } from "./Table/index.vue";
export { default as SearchForm } from "./PageTemplate/SearchForm.vue";
export { default as FormDialog } from "./PageTemplate/FormDialog.vue";
export { default as DetailDialog } from "./PageTemplate/DetailDialog.vue";
export { default as DictHelper } from "./PageTemplate/DictHelper.vue";

// 导出 Hooks
export { useState } from "./PageTemplate/hooks/useState";

// 导出类型
export type * from "./PageTemplate/types";
export type * from "./Table/types";

// 全局安装函数
import PageTemplateComponent from "./PageTemplate/index.vue";
import TableComponent from "./Table/index.vue";

export default {
  install(app: App) {
    app.component("PageTemplate", PageTemplateComponent);
    app.component("Table", TableComponent);
  },
};

// 版本号
export const version = "1.0.0";
