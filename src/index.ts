import type { App } from "vue";

// 导出 PageTemplate 体系
export {
  PageTemplate,
  FormDialog,
  DetailDialog,
  Drawer,
  FileListDialog,
  SearchForm,
  AddableInputGroup,
  Date,
  Input,
  InputGroup,
  Line,
  Number,
  Radio,
  SafeHtml,
  Select,
  SelectChange,
  Textarea,
  Time,
  Upload,
  UploadCard,
  WangeEitor,
  DictHelper,
} from "./PageTemplate/index";
export { default as Table } from "./Table/index.vue";

// 导出 Hooks
export { useState } from "./PageTemplate/hooks/useState";

// 导出类型
export type {
  SelectComponentDictType,
  SelectType,
  RadioComponentDictType,
  UploadComponent,
  SelectChange as SelectChangeConfig,
  BaseConfigItem,
  SearchConfigItem,
  FormConfigItem,
  FormDialogConfigItem,
  PermissionConfig,
  ColumnConfigItem,
} from "./PageTemplate/types";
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
