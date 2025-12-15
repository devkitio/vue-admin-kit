/**
 * @file 组件配置类型定义
 * @description PageTemplate 组件所需的所有配置类型
 * @module types/component
 */

import type { FormItemRule } from "element-plus";
import type { VxeGridProps } from "vxe-table";
import type { Ref } from "vue";
import type { ComponentType } from "../components/PageTemplate/utils/componentMap";
import type { DictDataOption } from "./base";

// 前向声明 pageDataType，避免循环依赖
// 实际类型在 table.ts 中定义
export interface pageDataType {
  tableOptions?: any;
  params?: {
    pageNum: number;
    pageSize: number;
    [key: string]: any;
  };
  total?: number;
  showSearch?: boolean;
  paginationConfig?: {
    pageSizes: number[];
    size: "large" | "default" | "small";
  };
  checkTableData?: any[];
  loading?: boolean;
  api?: {
    list: (params: any) => Promise<any>;
    [key: string]: any;
  };
  searchConfig?: any;
  formConfig?: any;
  columnsConfig?: any;
  getData?: (api: any, callback?: any) => void;
  [key: string]: any;
}

// ============================================================
// 基础组件类型
// ============================================================

/**
 * 基础组件通用配置
 */
export type ComponentBase = {
  type: ComponentType;
  prop?: string;
  label?: string;
  span?: number;
  required?:
    | boolean
    | (({
        pageData,
        formData,
      }: {
        pageData: pageDataType;
        formData: Record<string, any>;
      }) => boolean);
  rules?: FormItemRule[];
  defaultValue?: any;
  disabled?: boolean;
  readonly?: boolean;
  editDisabled?: boolean;
  placeholder?: string;
};

/**
 * 输入框/多行输入
 */
export type InputComponent = ComponentBase & {
  type: "input" | "textarea";
  rows?: number;
  suffix?: string;
  suffixType?: "text" | "icon" | "component";
};

/**
 * 数字输入
 */
export type NumberComponent = ComponentBase & {
  type: "number";
  min?: number;
  max?: number;
  precision?: number;
  width?: string;
  suffix?: string;
  stepStrictly?: boolean;
  step?: number;
};

/**
 * 下拉选择（直接 options）
 */
export type SelectComponentOptions = ComponentBase & {
  type: "select";
  options: Array<{ label: string; value: any }>;
  filterable?: boolean;
  remote?: boolean;
  remoteParam?: string;
  multiple?: boolean;
  change?: ({
    pageData,
    formData,
    value,
    dictItem,
  }: {
    pageData: pageDataType;
    formData: Record<string, any>;
    value: string;
    dictItem: DictDataOption;
  }) => void;
};

/**
 * 下拉选择（字典）
 */
export type SelectComponentDictType = ComponentBase & {
  type: "select";
  dictType: string;
  options?: Array<{ label: string; value: any }>;
  filterable?: boolean;
  remote?: boolean;
  remoteParam?: string;
  multiple?: boolean;
  change?: ({
    pageData,
    formData,
    value,
    dictItem,
  }: {
    pageData: pageDataType;
    formData: Record<string, any>;
    value: string;
    dictItem: DictDataOption;
  }) => void;
};

export type SelectType = SelectComponentOptions | SelectComponentDictType;

/**
 * 日期/时间（日期类）
 */
export type DateComponent = ComponentBase & {
  type: "date";
  dateType?:
    | "date"
    | "datetime"
    | "daterange"
    | "datetimerange"
    | "month"
    | "year"
    | "week";
};

/**
 * 时间（时间类）
 */
export type TimeComponent = ComponentBase & {
  type: "time";
  timeFormat?: "HH:mm:ss" | "HH:mm" | "mm:ss";
};

/**
 * 单选（直接 options）
 */
export type RadioComponentOptions = ComponentBase & {
  type: "radio";
  options: Array<{ label: string; value: any }>;
};

/**
 * 单选（字典）
 */
export type RadioComponentDictType = ComponentBase & {
  type: "radio";
  dictType: string;
  options?: Array<{ label: string; value: any }>;
};

/**
 * 上传组件（普通/卡片）
 */
export type UploadComponent = ComponentBase & {
  type: "upload" | "uploadCard";
  uploadConfigList: Array<{
    prop?: string;
    label?: string;
    span?: number;
    required?: boolean;
    rules?: FormItemRule[];
    defaultValue?: any;
    readonly?: boolean;
    editDisabled?: boolean;
    placeholder?: string;
    multiple?: boolean;
    data?: { [key: string]: any };
    showFileList?: boolean;
    drag?: boolean;
    accept?: string;
    onPreview?: (file: File) => void;
    onRemove?: (file: File) => void;
    onSuccess?: (response: any, file: File) => void;
    onError?: (err: any, file: File) => void;
    onProgress?: (event: ProgressEvent, file: File) => void;
    onChange?: (file: File) => void;
    onExceed?: (files: File[]) => void;
    beforeUpload?: (file: File) => boolean | Promise<boolean>;
    beforeRemove?: (file: File) => boolean | Promise<boolean>;
    fileList?: File[];
    listType?: "text" | "picture" | "picture-card";
    autoUpload?: boolean;
    disabled?: boolean;
    limit?: number;
    bizType?: string;
    compress?: boolean;
  }>;
};

/**
 * 富文本编辑器
 */
export type EditorComponent = ComponentBase & {
  type: "editor";
};

/**
 * 分割线/分组标题
 */
export type LineComponent = ComponentBase & {
  type: "line";
  label?: string;
  span?: number;
  style?: { [key: string]: string | number };
  btnClick?: (context: { formData: Record<string, any> }) => void;
  btnTitle?: string;
};

/**
 * 可增删的输入组
 */
export type AddableInputGroup = ComponentBase & {
  type: "addableInputGroup";
};

/**
 * 简单输入组
 */
export type InputGroup = ComponentBase & {
  type: "inputGroup";
  children: { type: "input" | "textarea"; prop: string; label: string }[];
};

/**
 * 选择变更组件
 */
export type SelectChange = ComponentBase & {
  type: "selectChange";
  dictType: string;
  change?: ({
    pageData,
    formData,
    value,
    dictItem,
  }: {
    pageData: pageDataType;
    formData: Record<string, any>;
    value: string;
    dictItem: DictDataOption;
  }) => void;
  mounted?: ({
    pageData,
    formData,
    radio,
    searchQuery,
    search,
  }: {
    pageData: pageDataType;
    formData: Record<string, any>;
    radio: Ref<any>;
    searchQuery: Ref<string>;
    search: () => void;
  }) => void;
};

// ============================================================
// 配置项类型
// ============================================================

/**
 * 权限配置
 */
export interface PermissionConfig {
  add?: string[];
  edit?: string[];
  delete?: string[];
  detail?: string[];
  batchDelete?: string[];
  export?: string[];
  import?: string[];
  template?: string[];
  [key: string]: string[] | undefined;
}

/** 通用配置项（所有组件的联合类型） */
export type BaseConfigItem =
  | InputComponent
  | NumberComponent
  | SelectComponentOptions
  | SelectComponentDictType
  | DateComponent
  | TimeComponent
  | RadioComponentOptions
  | RadioComponentDictType
  | UploadComponent
  | EditorComponent
  | LineComponent
  | AddableInputGroup
  | InputGroup
  | SelectChange;

/**
 * 搜索表单配置项
 */
export type SearchConfigItem = BaseConfigItem & {
  show?: boolean | ((params: { [key: string]: any }) => boolean);
  span?: number;
  filterable?: boolean;
  labelWidth?: string | number;
};

/**
 * 表单可见性上下文
 */
export type FormVisibilityContext = {
  pageData: any;
  formData: Record<string, any>;
};

/**
 * 表单配置项
 */
export type FormConfigItem = BaseConfigItem & {
  show?: boolean | ((context: FormVisibilityContext) => boolean);
};

/** 表单对话框配置项 */
export type FormDialogConfigItem = FormConfigItem & {};

type VxeColumn = NonNullable<VxeGridProps["columns"]>[number];

/**
 * 列配置项（扩展 vxe-table 列）
 */
export interface ColumnConfigItem extends VxeColumn {
  dictType?: string;
  displayType?: "text" | "tag";
  show?:
    | boolean
    | (({
        pageData,
        formData,
      }: {
        pageData: pageDataType;
        formData?: Record<string, any>;
      }) => boolean);
  filtersDictType?: string;
}
