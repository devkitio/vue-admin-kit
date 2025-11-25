/*
 * @Date: 2025-11-06 09:20:41
 * @LastEditTime: 2025-11-10 14:56:00
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/index.ts
 * @Description: PageTemplate 主入口 + 组件统一导出
 */

// 核心入口
export { default as PageTemplate } from "./index.vue";

// 抽屉/弹窗
export { default as FormDialog } from "./components/dialogs/FormDialog.vue";
export { default as DetailDialog } from "./components/dialogs/DetailDialog.vue";
export { default as Drawer } from "./components/dialogs/Drawer.vue";
export { default as FileListDialog } from "./components/dialogs/FileListDialog.vue";

// 搜索区域
export { default as SearchForm } from "./components/search/SearchForm.vue";

// 表单控件
export { default as AddableInputGroup } from "./components/formControls/AddableInputGroup.vue";
export { default as Date } from "./components/formControls/Date.vue";
export { default as Input } from "./components/formControls/Input.vue";
export { default as InputGroup } from "./components/formControls/InputGroup.vue";
export { default as Line } from "./components/formControls/Line.vue";
export { default as Number } from "./components/formControls/Number.vue";
export { default as Radio } from "./components/formControls/Radio.vue";
export { default as SafeHtml } from "./components/formControls/SafeHtml.vue";
export { default as Select } from "./components/formControls/Select.vue";
export { default as SelectChange } from "./components/formControls/SelectChange.vue";
export { default as Textarea } from "./components/formControls/Textarea.vue";
export { default as Time } from "./components/formControls/Time.vue";
export { default as Upload } from "./components/formControls/Upload.vue";
export { default as UploadCard } from "./components/formControls/UploadCard.vue";
export { default as WangeEitor } from "./components/formControls/WangeEitor.vue";

// 字典转换组件
export { default as DictHelper } from "./components/helpers/DictHelper.vue";

// 类型导出
export type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
} from "./types/index";

// 工具函数导出
export { downloadFile } from "./utils/downloadFile";
export { useTableHeightEmitter } from "./utils/useTableHeightEmitter";
