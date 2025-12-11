/*
 * @Date: 2025-11-07 09:29:39
 * @LastEditTime: 2025-12-10 13:30:35
 * @FilePath: /ruoyi/PageTemplate/src/index.ts
 * @Description: 包导出方内容
 */

// UnoCSS 虚拟模块 - 构建时会扫描组件中的原子类并生成 CSS
import "virtual:uno.css";

import type { App } from "vue";
import type { PageTemplateConfig } from "./PageTemplate/config";
import { providePageTemplateConfig } from "./PageTemplate/config";
import { getDictManager } from "./shared/utils/DictManager";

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
  downloadFile,
  useTableHeightEmitter,
} from "./PageTemplate/index";
export { default as Table } from "./Table/index.vue";

// 导出 Hooks
export { useState } from "./PageTemplate/hooks/useState";
export {
  defineSearchConfig,
  defineFormConfig,
  defineColumnsConfig,
  defineOptionsColumns,
  defineApiConfig,
  definePermissions,
} from "./PageTemplate/hooks/useState";
export {
  useAppStore,
  useAppStore as usePackageAppStore,
} from "@/store/modules/app";

// 导出列配置工具
export {
  col,
  getColumnConfig,
  withUnit,
  baseColumnConfigs,
  registerColumnConfig,
  registerColumnConfigs,
  clearColumnConfigs,
} from "./PageTemplate/utils/configOptions/columnsConfigOption";

// 导出表单配置工具
export {
  formCol,
  getFormConfig,
  baseFormConfigs,
  registerFormConfig,
  registerFormConfigs,
  clearFormConfigs,
} from "./PageTemplate/utils/configOptions/formConfigOption";

// 导出搜索配置工具
export {
  searchCol,
  getSearchConfig,
  baseSearchConfigs,
  registerSearchConfig,
  registerSearchConfigs,
  clearSearchConfigs,
} from "./PageTemplate/utils/configOptions/searchConfigOption";

// 导出操作辅助工具
export {
  useConfirmAction,
  confirmAction,
  createStatusToggle,
} from "./shared/utils/actionHelpers";
export type { ConfirmOptions } from "./shared/utils/actionHelpers";

// 导出配置定义辅助函数
export {
  defineTableOperations,
  defineOperateColumns,
  showWhen,
  showWhenIn,
  showAll,
  showAny,
} from "./shared/utils/defineHelpers";

// 导出验证工具
export {
  isPathMatch,
  isHttp,
  isExternal,
  validURL,
  validEmail,
  validPhone,
  validLowerCase,
  validUpperCase,
  validAlphabets,
  isString,
  isArray,
  isEmpty,
  isNotEmpty,
} from "./shared/utils/validate";

// 导出文件选择工具
export { handleFileChangeExcel } from "./shared/utils/fileSelection";

// 导出权限指令
export {
  vHasPermi,
  vHasRole,
  configurePermissionDirective,
  registerPermissionDirectives,
  hasPermission,
  hasRole,
} from "./shared/directives";
export type {
  PermissionGetter,
  RoleGetter,
  PermissionDirectiveConfig,
} from "./shared/directives";

// 导出对话框 Hook
export { useDialog } from "./shared/hooks/useDialog";
export type {
  UseDialogOptions,
  UseDialogReturn,
} from "./shared/hooks/useDialog";

// 导出字典管理
export {
  DictManager,
  getDictManager,
  resetDictManager,
} from "./shared/utils/DictManager";
export {
  getCustomAdapter,
  getAllCustomAdapters,
  hasCustomAdapter,
} from "./shared/utils/dictAdapters";
export {
  useDict,
  useDictReactive,
  useDictLabel,
  useDictOptions,
  useDictTagType,
  getDictLabel,
  getDictLabels,
  preloadDicts,
  clearDictCache,
  isDictLoaded,
  areDictsLoaded,
} from "./shared/hooks/useDict";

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
export type { DictAdapterConfig } from "./shared/utils/dictAdapters";
export type * from "./Table/types";
export type { PageTemplateConfig } from "./PageTemplate/config";
export type { PageTemplateExposed } from "./PageTemplate/types/exposed";
export type { ConfigOptions } from "./PageTemplate/hooks/useState";

// 全局安装函数
import PageTemplateComponent from "./PageTemplate/index.vue";
import TableComponent from "./Table/index.vue";
import { installElementPlus } from "./shared/plugins/elementPlus";

export default {
  install(app: App) {
    installElementPlus(app);
    app.component("PageTemplate", PageTemplateComponent);
    app.component("Table", TableComponent);
  },
};

/**
 * PageTemplate 全局初始化
 * @description 可选调用，用于注入依赖与预加载字典
 */
export async function setupPageTemplate(options: PageTemplateConfig = {}) {
  const merged = providePageTemplateConfig(options);
  const { dict } = merged;
  if (
    dict.preload &&
    Array.isArray(dict.commonTypes) &&
    dict.commonTypes.length > 0
  ) {
    const manager = getDictManager();
    await manager.preload(dict.commonTypes);
  }
}

export {
  providePageTemplateConfig,
  usePageTemplateConfig,
  resetPageTemplateConfig,
} from "./PageTemplate/config";
