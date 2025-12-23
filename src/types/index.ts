/**
 * @file 类型定义统一导出入口
 * @description 集中导出组件库所有公开类型
 * @module types
 */

// ============================================================
// 基础类型
// ============================================================

export type {
  SizeType,
  ButtonType,
  LabelPosition,
  Direction,
  ElTagType,
  DictDataOption,
  ConfigOptions,
  Logger,
  OperateColumnBase,
  OperateColumnDropdown,
  OperateColumn,
  TableColumn,
  TableOptions,
  VxeGridType,
  Ref,
} from "./base";

// ============================================================
// 组件配置类型
// ============================================================

export type {
  BasePageConfig,
  ComponentBase,
  InputComponent,
  NumberComponent,
  SelectComponentOptions,
  SelectComponentDictType,
  SelectType,
  DateComponent,
  TimeComponent,
  RadioComponentOptions,
  RadioComponentDictType,
  UploadComponent,
  EditorComponent,
  LineComponent,
  AddableInputGroup,
  InputGroup,
  SelectChange,
  BaseConfigItem,
  SearchConfigItem,
  FormVisibilityContext,
  FormConfigItem,
  FormDialogConfigItem,
  ColumnConfigItem,
  PermissionConfig,
  pageDataType,
  // 标签渲染类型
  TagType,
  TagItem,
  TagData,
  TagConfig,
} from "./component";

// ============================================================
// Table 组件类型
// ============================================================

export type { PaginationConfig, QueryParams, ApiConfig } from "./table";

// ============================================================
// 字典相关类型
// ============================================================

export type {
  DictLoadOptions,
  DictLoadResult,
  DictStoreState,
  DictStoreStats,
  DictConfig,
  DictAdapterConfig,
  DictApiMap,
  DictTypeConstants,
} from "./dict";

export { isDictDataOption, isDictLoadResult } from "./dict";

// ============================================================
// API 相关类型
// ============================================================

export type {
  ApiResponse,
  OssUploadResult,
  OssApi,
  ComponentLibraryApis,
} from "./api";

// ============================================================
// useState Hook 类型
// ============================================================

export type {
  UseStateLogger,
  ActionType,
  UseStateErrorContext,
  UseStateSuccessContext,
  UseStateHandlers,
  WrappedConfig,
  MaybeConfig,
  ParamsProvider,
  UseStateOptions,
  CheckResOptions,
} from "./useState";

// ============================================================
// 全局配置类型
// ============================================================

export type {
  FormItemSizeType,
  CalculateHeightFn,
  PageTemplateDependencies,
  PageTemplateDictOptions,
  PageTemplateUIOptions,
  PageTemplateConfig,
  InternalConfig,
} from "./config";

// ============================================================
// Hook 相关类型
// ============================================================

export type {
  UseDialogOptions,
  UseDialogReturn,
  ConfirmType,
  ConfirmOptions,
} from "./hooks";

export type {
  UseTableHeightOptions,
  TableHeightState,
} from "../shared/hooks/useTableHeight";

// ============================================================
// 指令相关类型
// ============================================================

export type {
  PermissionGetter,
  RoleGetter,
  PermissionDirectiveConfig,
} from "./directive";

// ============================================================
// 组件暴露类型
// ============================================================

export type { PageTemplateExposed } from "./exposed";

// ============================================================
// Descriptions 组件类型
// ============================================================

export type {
  DescriptionItemType,
  DescriptionItemConfig,
  DescriptionSectionConfig,
  FileItem,
} from "../components/Descriptions/types";

// ============================================================
// 兼容别名
// ============================================================

export type { SelectChange as SelectChangeConfig } from "./component";
export type { AddableInputGroup as AddableInputGroupComponent } from "./component";
export type { InputGroup as InputGroupComponent } from "./component";
