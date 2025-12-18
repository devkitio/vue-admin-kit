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

/**
 * 页面级共享数据类型
 * @description 前向声明，避免循环依赖，实际类型在 table.ts 中定义
 * @template TEntity - 实体类型
 * @template TSearchParams - 搜索参数类型
 */
export interface pageDataType<TEntity = any, TSearchParams = any> {
  tableOptions?: {
    data?: TEntity[];
    loading?: boolean;
    seqConfig?: any;
    [key: string]: any;
  }; // 表格配置
  params?: {
    pageNum: number; // 当前页码
    pageSize: number; // 每页条数
    [key: string]: any; // 兼容其他动态参数
  } & Partial<TSearchParams>; // 交叉类型，包含基本分页和自定义搜索参数
  total?: number; // 数据总条数
  showSearch?: boolean; // 是否显示搜索栏
  paginationConfig?: {
    pageSizes: number[]; // 每页条数选项
    size: "large" | "default" | "small"; // 分页组件尺寸
  };
  checkTableData?: TEntity[]; // 已选中的表格数据
  loading?: boolean; // 表格加载状态
  api?: {
    list: (params: any) => Promise<any>; // 列表查询接口
    [key: string]: any; // 其他接口
  };
  searchConfig?: any; // 搜索配置
  formConfig?: any; // 表单配置
  columnsConfig?: any; // 列配置
  getData?: (api: any, callback?: any) => void; // 获取数据函数
  /** 参数转换钩子 */
  transformParams?: (params: TSearchParams) => any;
  /** 响应转换钩子 */
  transformResponse?: (response: any) => { rows: TEntity[]; total: number };
  [key: string]: any; // 其他扩展属性
}

// ============================================================
// 基础组件类型
// ============================================================

/**
 * 基础组件通用配置
 * @description 所有表单组件的公共属性
 */
export type ComponentBase = {
  type: ComponentType; // 组件类型
  prop?: string; // 字段名
  label?: string; // 标签文本
  span?: number; // 栅格占位格数
  required?: // 是否必填
  | boolean
    | (({
        pageData,
        formData,
      }: {
        pageData: pageDataType;
        formData: Record<string, any>;
      }) => boolean);
  rules?: FormItemRule[]; // 校验规则
  defaultValue?: any; // 默认值
  disabled?: boolean; // 是否禁用
  readonly?: boolean; // 是否只读
  editDisabled?: boolean; // 编辑时是否禁用
  placeholder?: string; // 占位文本
};

/**
 * 输入框/多行输入组件
 * @description 支持单行输入和多行文本域
 */
export type InputComponent = ComponentBase & {
  type: "input" | "textarea"; // 组件类型：输入框或文本域
  rows?: number; // 文本域行数
  suffix?: string; // 后缀内容
  suffixType?: "text" | "icon" | "component"; // 后缀类型
};

/**
 * 数字输入组件
 * @description 数字输入框，支持精度和范围控制
 */
export type NumberComponent = ComponentBase & {
  type: "number"; // 组件类型
  min?: number; // 最小值
  max?: number; // 最大值
  precision?: number; // 数值精度
  width?: string; // 组件宽度
  suffix?: string; // 后缀内容
  stepStrictly?: boolean; // 是否只能输入步长的倍数
  step?: number; // 步长
};

/**
 * 下拉选择组件（直接传入 options）
 * @description 通过 options 数组配置选项
 */
export type SelectComponentOptions = ComponentBase & {
  type: "select"; // 组件类型
  options: Array<{ label: string; value: any }>; // 选项列表
  filterable?: boolean; // 是否可搜索
  remote?: boolean; // 是否远程搜索
  remoteParam?: string; // 远程搜索参数名
  multiple?: boolean; // 是否多选
  change?: ({
    // 值变化回调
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
 * 下拉选择组件（字典类型）
 * @description 通过 dictType 从字典获取选项
 */
export type SelectComponentDictType = ComponentBase & {
  type: "select"; // 组件类型
  dictType: string; // 字典类型编码
  options?: Array<{ label: string; value: any }>; // 额外选项列表
  filterable?: boolean; // 是否可搜索
  remote?: boolean; // 是否远程搜索
  remoteParam?: string; // 远程搜索参数名
  multiple?: boolean; // 是否多选
  change?: ({
    // 值变化回调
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
 * 下拉选择组件联合类型
 * @description 下拉选择的两种配置方式
 */
export type SelectType = SelectComponentOptions | SelectComponentDictType;

/**
 * 日期组件
 * @description 日期/日期时间/日期范围选择器
 */
export type DateComponent = ComponentBase & {
  type: "date"; // 组件类型
  dateType?: // 日期类型
  | "date" // 日期
    | "datetime" // 日期时间
    | "daterange" // 日期范围
    | "datetimerange" // 日期时间范围
    | "month" // 月份
    | "year" // 年份
    | "week"; // 周
};

/**
 * 时间组件
 * @description 时间选择器
 */
export type TimeComponent = ComponentBase & {
  type: "time"; // 组件类型
  timeFormat?: "HH:mm:ss" | "HH:mm" | "mm:ss"; // 时间格式
};

/**
 * 单选组件（直接传入 options）
 * @description 通过 options 数组配置选项
 */
export type RadioComponentOptions = ComponentBase & {
  type: "radio"; // 组件类型
  options: Array<{ label: string; value: any }>; // 选项列表
};

/**
 * 单选组件（字典类型）
 * @description 通过 dictType 从字典获取选项
 */
export type RadioComponentDictType = ComponentBase & {
  type: "radio"; // 组件类型
  dictType: string; // 字典类型编码
  options?: Array<{ label: string; value: any }>; // 额外选项列表
};

/**
 * 上传组件
 * @description 文件上传，支持普通上传和卡片式上传
 */
export type UploadComponent = ComponentBase & {
  type: "upload" | "uploadCard"; // 组件类型：普通上传或卡片上传
  uploadConfigList: Array<{
    prop?: string; // 字段名
    label?: string; // 标签文本
    span?: number; // 栅格占位格数
    required?: boolean; // 是否必填
    rules?: FormItemRule[]; // 校验规则
    defaultValue?: any; // 默认值
    readonly?: boolean; // 是否只读
    editDisabled?: boolean; // 编辑时是否禁用
    placeholder?: string; // 占位文本
    multiple?: boolean; // 是否支持多选
    data?: { [key: string]: any }; // 上传时附带的额外参数
    showFileList?: boolean; // 是否显示已上传文件列表
    drag?: boolean; // 是否启用拖拽上传
    accept?: string; // 接受上传的文件类型
    onPreview?: (file: File) => void; // 点击文件列表中已上传的文件时的钩子
    onRemove?: (file: File) => void; // 文件列表移除文件时的钩子
    onSuccess?: (response: any, file: File) => void; // 文件上传成功时的钩子
    onError?: (err: any, file: File) => void; // 文件上传失败时的钩子
    onProgress?: (event: ProgressEvent, file: File) => void; // 文件上传时的钩子
    onChange?: (file: File) => void; // 文件状态改变时的钩子
    onExceed?: (files: File[]) => void; // 文件超出个数限制时的钩子
    beforeUpload?: (file: File) => boolean | Promise<boolean>; // 上传文件之前的钩子
    beforeRemove?: (file: File) => boolean | Promise<boolean>; // 删除文件之前的钩子
    fileList?: File[]; // 上传的文件列表
    listType?: "text" | "picture" | "picture-card"; // 文件列表的类型
    autoUpload?: boolean; // 是否在选取文件后立即进行上传
    disabled?: boolean; // 是否禁用
    limit?: number; // 最大允许上传个数
    bizType?: string; // 业务类型
    compress?: boolean; // 是否压缩图片
  }>;
};

/**
 * 富文本编辑器组件
 * @description 富文本编辑器
 */
export type EditorComponent = ComponentBase & {
  type: "editor"; // 组件类型
};

/**
 * 分割线组件
 * @description 用于表单分组的分割线
 */
export type LineComponent = ComponentBase & {
  type: "line"; // 组件类型
  label?: string; // 分割线标题
  span?: number; // 栅格占位格数
  style?: { [key: string]: string | number }; // 自定义样式
  btnClick?: (context: { formData: Record<string, any> }) => void; // 按钮点击回调
  btnTitle?: string; // 按钮标题
};

/**
 * 可增减输入组组件
 * @description 支持动态增减的输入组
 */
export type AddableInputGroup = ComponentBase & {
  type: "addableInputGroup"; // 组件类型
};

/**
 * 输入组组件
 * @description 固定的输入组
 */
export type InputGroup = ComponentBase & {
  type: "inputGroup"; // 组件类型
  children: { type: "input" | "textarea"; prop: string; label: string }[]; // 子输入项配置
};

/**
 * 带变化回调的下拉选择组件
 * @description 选择变化时触发回调
 */
export type SelectChange = ComponentBase & {
  type: "selectChange"; // 组件类型
  dictType: string; // 字典类型编码
  change?: ({
    // 值变化回调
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
    // 组件挂载回调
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
 * @description 各操作按钮的权限码配置
 */
export interface PermissionConfig {
  add?: string[]; // 新增权限
  edit?: string[]; // 编辑权限
  delete?: string[]; // 删除权限
  detail?: string[]; // 详情权限
  batchDelete?: string[]; // 批量删除权限
  export?: string[]; // 导出权限
  import?: string[]; // 导入权限
  template?: string[]; // 模板权限
  [key: string]: string[] | undefined; // 其他自定义权限
}

/**
 * 基础配置项联合类型
 * @description 所有表单组件配置的联合类型
 */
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
 * @description 搜索栏表单项配置
 */
export type SearchConfigItem = BaseConfigItem & {
  show?: boolean | ((params: { [key: string]: any }) => boolean); // 显示条件
  span?: number; // 栅格占位格数
  filterable?: boolean; // 是否可搜索
  labelWidth?: string | number; // 标签宽度
};

/**
 * 表单可见性上下文
 * @description 表单项显示条件的上下文参数
 */
export type FormVisibilityContext = {
  pageData: any; // 页面数据
  formData: Record<string, any>; // 表单数据
};

/**
 * 表单配置项
 * @description 新增/编辑表单项配置
 */
export type FormConfigItem = BaseConfigItem & {
  show?: boolean | ((context: FormVisibilityContext) => boolean); // 显示条件
};

/**
 * 表单对话框配置项
 * @description 对话框表单项配置
 */
export type FormDialogConfigItem = FormConfigItem & {};

type VxeColumn = NonNullable<VxeGridProps["columns"]>[number];

/**
 * 列配置项
 * @description 扩展 vxe-table 列配置
 */
export interface ColumnConfigItem extends VxeColumn {
  dictType?: string; // 字典类型
  displayType?: "text" | "tag"; // 显示类型
  show?: // 显示条件
  | boolean
    | (({
        pageData,
        formData,
      }: {
        pageData: pageDataType;
        formData?: Record<string, any>;
      }) => boolean);
  filtersDictType?: string; // 筛选字典类型
}
