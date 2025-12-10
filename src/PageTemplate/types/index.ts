/*
 * @Date: 2025-10-11 17:39:09
 * @LastEditTime: 2025-12-09 16:50:24
 * @FilePath: /PageTemplate/src/PageTemplate/types/index.ts
 * @Description: PageTemplate 组件类型定义
 */

/**
 * PageTemplate 类型定义模块
 *
 * @description 定义 PageTemplate 组件所需的所有类型，包括：
 * - 基础组件配置类型（ComponentBase）
 * - 各种表单控件类型（Input、Select、Date 等）
 * - 搜索配置类型（SearchConfigItem）
 * - 表单配置类型（FormConfigItem、FormDialogConfigItem）
 * - 列配置类型（ColumnConfigItem）
 * - 权限配置类型（PermissionConfig）
 *
 * @module PageTemplate/types
 */
import type { FormItemRule } from "element-plus";
import { ComponentType } from "../utils/componentMap";
import type { VxeGridProps } from "vxe-table";
import type { pageDataType } from "@/Table/types";
import type { DictDataOption } from "@/shared/types/dict";
import type { Ref } from "vue";

/**
 * 基础组件通用配置
 * - type：组件类型
 * - prop：字段名（用于表单/数据绑定的 key）
 * - label：字段标签（表单项显示名称）
 * - span：占据的栅格数（24 栅格制）
 * - required：是否必填（支持函数：基于 pageData、formData 动态控制）
 * - rules：校验规则（Element Plus FormItemRule）
 * - defaultValue：默认值
 * - disabled：是否禁用
 * - readonly：是否只读
 * - editDisabled：编辑时禁用
 * - placeholder：占位提示文案
 */
type ComponentBase = {
  type: ComponentType;
  prop?: string;
  label?: string;
  span?: number;
  /**
   * 是否必填
   * - 支持布尔值或函数形式
   * - 函数参数包含 pageData 和 formData，可基于上下文动态控制
   * @example
   *
   *  required: ({ pageData, formData }) => {
   *    return formData['someField'] === 'specificValue';
   *  }
   */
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
 * - type：'input' | 'textarea'
 * - rows：输入行数（仅 textarea 有效）
 * - suffix：后缀内容（文本/图标/组件）
 * - suffixType：后缀类型（text/icon/component）
 */
type InputComponent = ComponentBase & {
  type: "input" | "textarea";
  rows?: number;
  suffix?: string;
  suffixType?: "text" | "icon" | "component";
};

/**
 * 数字输入
 * - type：'number'
 * - min/max：最小/最大值
 * - precision：小数精度
 * - width：输入框宽度
 * - suffix：后缀文本
 * - stepStrictly：仅允许 step 倍数
 * - step：步长
 */
type NumberComponent = ComponentBase & {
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
 * - type：'select'
 * - options：选项列表
 * - filterable：是否可搜索
 * - remote/remoteParam：远程搜索及参数字段
 * - multiple：是否多选
 */
type SelectComponentOptions = ComponentBase & {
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
 * - type：'select'
 * - dictType：字典类型（优先使用字典）
 * - options：直接配置选项（优先级低于字典）
 * - 其余同 SelectComponentOptions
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
 * - type：'date'
 * - dateType：日期类型
 */
type DateComponent = ComponentBase & {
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
 * - type：'time'
 * - timeFormat：时间格式
 */
type TimeComponent = ComponentBase & {
  type: "time";
  timeFormat?: "HH:mm:ss" | "HH:mm" | "mm:ss";
};

/**
 * 单选（直接 options）
 * - type：'radio'
 * - options：选项列表
 */
type RadioComponentOptions = ComponentBase & {
  type: "radio";
  options: Array<{ label: string; value: any }>;
};

/**
 * 单选（字典）
 * - type：'radio'
 * - dictType：字典类型
 * - options：直接配置选项（低优先级）
 */
export type RadioComponentDictType = ComponentBase & {
  type: "radio";
  dictType: string;
  options?: Array<{ label: string; value: any }>;
};

/**
 * 上传组件（普通/卡片）
 * - type：'upload' | 'uploadCard'
 * - uploadConfigList：子项上传配置数组（字段见 Upload 子项说明）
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
 * - type：'editor'
 */
type editorComponent = ComponentBase & {
  type: "editor";
};

/**
 * 分割线/分组标题
 * - type：'line'
 * - label：标题文本
 * - span：占据的栅格数
 * - style：自定义样式
 * - btnClick：按钮点击事件
 * - btnTitle：按钮标题
 */
type lineComponent = ComponentBase & {
  type: "line";
  label?: string;
  span?: number;
  style?: { [key: string]: string | number };
  btnClick?: (context: { formData: Record<string, any> }) => void;
  btnTitle?: string;
};

/**
 * 可增删的输入组
 * - type：'addableInputGroup'
 */
type AddableInputGroup = ComponentBase & {
  type: "addableInputGroup";
};

/**
 * 简单输入组
 * - type：'inputGroup'
 * - children：子项配置数组（type/prop/label）
 */
type InputGroup = ComponentBase & {
  type: "inputGroup";
  children: { type: "input" | "textarea"; prop: string; label: string }[];
};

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

/**
 * 权限配置
 * - add/edit/delete/detail/batchDelete/export/import/template：对应权限点
 * - 允许自定义权限键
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
  | editorComponent
  | lineComponent
  | AddableInputGroup
  | InputGroup
  | SelectChange;

/**
 * 搜索表单配置项
 * - show：是否显示（支持函数动态控制）
 * - span：占据的栅格数（24 栅格制）
 * - filterable：是否可过滤
 * - labelWidth：标签宽度
 */
export type SearchConfigItem = BaseConfigItem & {
  show?: boolean | ((params: { [key: string]: any }) => boolean);
  span?: number;
  filterable?: boolean;
  labelWidth?: string | number;
};

type FormVisibilityContext = {
  pageData: any;
  formData: Record<string, any>;
};

/**
 * 表单配置项
 * - show：是否显示（根据上下文动态控制）
 */
export type FormConfigItem = BaseConfigItem & {
  show?: boolean | ((context: FormVisibilityContext) => boolean);
};

/** 表单对话框配置项 */
export type FormDialogConfigItem = FormConfigItem & {};

type VxeColumn = NonNullable<VxeGridProps["columns"]>[number];

/**
 * 列配置项（扩展 vxe-table 列）
 * - dictType：字典类型（用于字典渲染）
 * - displayType：字典展示类型（text 文本 / tag 标签）
 * - show：是否显示（支持函数动态控制）
 * - filtersDictType：过滤器字典类型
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
