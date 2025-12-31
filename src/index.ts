/*
 * @Date: 2025-11-07 09:29:39
 * @LastEditTime: 2025-12-18 13:56:12
 * @FilePath: /ruoyi/PageTemplate/src/index.ts
 * @Description: 包导出方内容
 */

// UnoCSS 虚拟模块 - 构建时会扫描组件中的原子类并生成 CSS
import "virtual:uno.css";

import type { App } from "vue";
import type { PageTemplateConfig } from "./components/PageTemplate/config";
import { providePageTemplateConfig } from "./components/PageTemplate/config";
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
  DictTag,
  downloadFile,
  useTableHeightEmitter,
} from "./components/PageTemplate/index";
export { default as Table } from "./components/Table/index.vue";
export { default as Descriptions } from "./components/Descriptions/index.vue";

// 导出 Hooks
export { useState } from "./components/PageTemplate/hooks/useState";
export {
  defineSearchConfig,
  defineFormConfig,
  defineColumnsConfig,
  defineOptionsColumns,
  defineApiConfig,
  definePermissions,
} from "./components/PageTemplate/hooks/useState";
export { usePackageAppConfig } from "@/shared/hooks/usePackageAppConfig";

// 导出列配置工具
export {
  col,
  getColumnConfig,
  withUnit,
  baseColumnConfigs,
  registerColumnConfig,
  registerColumnConfigs,
  clearColumnConfigs,
} from "./components/PageTemplate/utils/configOptions/columnsConfigOption";

// 导出表单配置工具
export {
  formCol,
  getFormConfig,
  baseFormConfigs,
  registerFormConfig,
  registerFormConfigs,
  clearFormConfigs,
} from "./components/PageTemplate/utils/configOptions/formConfigOption";

// 导出搜索配置工具
export {
  searchCol,
  getSearchConfig,
  baseSearchConfigs,
  registerSearchConfig,
  registerSearchConfigs,
  clearSearchConfigs,
} from "./components/PageTemplate/utils/configOptions/searchConfigOption";

// 导出操作辅助工具
export {
  useConfirmAction,
  confirmAction,
  createStatusToggle,
} from "./shared/utils/actionHelpers";
export type { ConfirmOptions } from "./types";

// 导出配置定义辅助函数
export {
  defineTableOperations,
  defineOperateColumns,
  showWhen,
  showWhenIn,
  showAll,
  showAny,
} from "./shared/utils/defineHelpers";

// 导出响应格式化工具
export { formatterRes, formatterListRes } from "./shared/utils/formatterRes";
export { checkRes } from "./shared/utils/checkRes";
export type { CheckResOptions } from "./types";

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
export type { UseDialogOptions, UseDialogReturn } from "./types";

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

// ============================================================
// 类型导出（统一从 types 模块导出）
// ============================================================

// PageTemplate 配置类型
export type {
  PageTemplateConfig,
  PageTemplateDependencies,
  PageTemplateDictOptions,
  PageTemplateUIOptions,
  FormItemSizeType,
} from "./types";

// 组件配置类型
export type {
  SearchConfigItem,
  FormConfigItem,
  FormDialogConfigItem,
  ColumnConfigItem,
  PermissionConfig,
  BaseConfigItem,
  SelectComponentDictType,
  SelectType,
  RadioComponentDictType,
  UploadComponent,
  SelectChangeConfig,
  PageTemplateExposed,
} from "./types";

// useState Hook 类型
export type {
  ConfigOptions,
  UseStateOptions,
  UseStateHandlers,
  UseStateLogger,
  UseStateErrorContext,
  UseStateSuccessContext,
} from "./types";

// Table 组件类型
export type {
  TableColumn,
  OperateColumnBase,
  OperateColumn,
  TableOptions,
  VxeGridType,
  pageDataType,
} from "./types";

// 字典相关类型
export type {
  ElTagType,
  DictDataOption,
  DictLoadOptions,
  DictLoadResult,
  DictStoreState,
  DictStoreStats,
  DictConfig,
  DictAdapterConfig,
  DictApiMap,
  DictTypeConstants,
} from "./types";

// Descriptions 组件类型
export type {
  DescriptionItemType,
  DescriptionItemConfig,
  DescriptionSectionConfig,
  FileItem,
} from "./types";

// Descriptions 配置辅助函数
export { defineDescriptionsConfig } from "./components/Descriptions/utils";

// API 相关类型
export type {
  ApiResponse,
  OssUploadResult,
  OssApi,
  ComponentLibraryApis,
} from "./types";

// 全局安装函数（可选，用于需要全局注册组件的场景）
import PageTemplateComponent from "./components/PageTemplate/index.vue";
import TableComponent from "./components/Table/index.vue";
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
} from "./components/PageTemplate/config";

// 导出表格高度 Hook
export {
  useTableHeight,
  isElementVisible,
} from "./shared/hooks/useTableHeight";
export type {
  TableHeightState,
  UseTableHeightOptions,
} from "./shared/hooks/useTableHeight";

// 导出字典类型守卫函数
export { isDictDataOption, isDictLoadResult } from "./types";
