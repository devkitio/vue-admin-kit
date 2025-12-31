/**
 * @file 组件配置类型定义
 * @description PageTemplate 组件所需的所有配置类型
 * @module types/component
 */

import type { FormItemRule, TagProps } from "element-plus";
import type { VxeGridProps } from "vxe-table";
import type { Ref } from "vue";
import type { ComponentType } from "../components/PageTemplate/utils/componentMap";
import type { DictDataOption } from "./base";

// ============================================================
// 页面配置基础类型
// ============================================================

/**
 * 页面配置基础类型
 * @description UseStateOptions 和 pageDataType 的共享基础配置
 * @template TEntity - 实体类型
 * @template TSearchParams - 搜索参数类型
 */
export interface BasePageConfig<TEntity = any, TSearchParams = any> {
  /** 搜索/分页参数 */
  params?: {
    pageNum: number;
    pageSize: number;
    [key: string]: any;
  } & Partial<TSearchParams>;
  /** 表格配置 */
  tableOptions?: {
    data?: TEntity[];
    loading?: boolean;
    seqConfig?: any;
    [key: string]: any;
  };
  /** 搜索表单配置 */
  searchConfig?: any;
  /** 新增/编辑表单配置 */
  formConfig?: any;
  /** 表格列配置 */
  columnsConfig?: any;
  /** 参数转换钩子，在发送请求前转换搜索参数 */
  transformParams?: (params: TSearchParams) => any;
  /** 响应转换钩子，转换接口返回的数据格式 */
  transformResponse?: (response: any) => { rows: TEntity[]; total: number };
}

/**
 * 页面级共享数据类型
 * @description PageTemplate 组件通过 provide/inject 共享的页面状态数据
 * @template TEntity - 实体类型，表格行数据的类型
 * @template TSearchParams - 搜索参数类型
 *
 * @example
 * ```ts
 * // 在子组件中获取页面数据
 * const pageData = inject<pageDataType>('pageData')
 *
 * // 访问表格数据
 * pageData.tableOptions?.data
 *
 * // 访问搜索参数
 * pageData.params?.customerName
 * ```
 */
export interface pageDataType<TEntity = any, TSearchParams = any>
  extends BasePageConfig<TEntity, TSearchParams> {
  /** 数据总条数 */
  total?: number;
  /** 是否显示搜索栏 */
  showSearch?: boolean;
  /** 分页组件配置 */
  paginationConfig?: {
    pageSizes: number[];
    size: "large" | "default" | "small";
  };
  /** 已选中的表格数据（多选时） */
  checkTableData?: TEntity[];
  /** 表格加载状态 */
  loading?: boolean;
  /** API 接口配置 */
  api?: {
    list: (params: any) => Promise<any>;
    [key: string]: any;
  };
  /** 获取数据函数 */
  getData?: (api: any, callback?: any) => void;
  /** UI 设置，支持简写和完整格式 */
  ui?: {
    searchCard?: boolean | { show: boolean };
    tableCard?: boolean | { show: boolean };
    /** 表单项尺寸，优先级：pageData.ui > props.size > 全局配置 */
    formItemSize?: "small" | "default" | "large";
    /** 表格区域 el-card 的 padding 高度（像素），优先级：pageData.ui > 全局配置 */
    tableCardPadding?: number;
  };
  /** 扩展属性 */
  [key: string]: any;
}

// ============================================================
// 基础组件类型
// ============================================================

/**
 * 基础组件通用配置
 * @description 所有表单组件的公共属性，搜索配置和表单配置都继承此类型
 *
 * @example
 * ```ts
 * const config: ComponentBase = {
 *   type: 'input',
 *   prop: 'customerName',
 *   label: '客户名称',
 *   span: 12,
 *   required: true,
 *   placeholder: '请输入客户名称'
 * }
 *
 * // 动态必填
 * const dynamicRequired: ComponentBase = {
 *   type: 'input',
 *   prop: 'remark',
 *   label: '备注',
 *   required: ({ formData }) => formData.status === '1'
 * }
 * ```
 */
export type ComponentBase = {
  type: ComponentType; // 组件类型，如 'input'、'select'、'date' 等
  prop?: string; // 字段名，对应表单数据的 key
  label?: string; // 标签文本，显示在表单项左侧
  span?: number; // 栅格占位格数，24 栅格系统，默认 12（半行）
  required?:
    | boolean
    | (({
        pageData,
        formData,
      }: {
        pageData: pageDataType;
        formData: Record<string, any>;
      }) => boolean); // 是否必填，支持布尔值或函数动态判断
  rules?: FormItemRule[]; // Element Plus 表单校验规则
  defaultValue?: any; // 默认值，新增时自动填充
  disabled?: boolean; // 是否禁用
  readonly?: boolean; // 是否只读
  editDisabled?: boolean; // 编辑时是否禁用（新增时可用，编辑时禁用）
  placeholder?: string; // 占位文本
};

/**
 * 输入框/多行输入组件
 * @description 支持单行输入和多行文本域
 *
 * @example
 * ```ts
 * // 单行输入
 * { type: 'input', prop: 'name', label: '名称' }
 *
 * // 多行文本域
 * { type: 'textarea', prop: 'remark', label: '备注', rows: 4 }
 * ```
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
 *
 * @example
 * ```ts
 * { type: 'number', prop: 'price', label: '价格', min: 0, precision: 2, suffix: '元' }
 * ```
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
 *
 * @example
 * ```ts
 * {
 *   type: 'select',
 *   prop: 'status',
 *   label: '状态',
 *   options: [
 *     { label: '启用', value: '1' },
 *     { label: '禁用', value: '0' }
 *   ]
 * }
 * ```
 */
export type SelectComponentOptions = ComponentBase & {
  type: "select"; // 组件类型
  options: Array<{ label: string; value: any }>; // 选项列表
  filterable?: boolean; // 是否可搜索
  remote?: boolean; // 是否远程搜索
  remoteParam?: string; // 远程搜索参数名
  multiple?: boolean; // 是否多选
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
  }) => void; // 值变化回调
};

/**
 * 下拉选择组件（字典类型）
 * @description 通过 dictType 从字典管理器获取选项，支持系统字典和自定义适配器
 *
 * @example
 * ```ts
 * // 使用系统字典
 * { type: 'select', prop: 'status', label: '状态', dictType: 'sys_status' }
 *
 * // 使用自定义适配器
 * { type: 'select', prop: 'userId', label: '用户', dictType: 'user_list', filterable: true }
 *
 * // 远程搜索
 * {
 *   type: 'select',
 *   prop: 'customerId',
 *   label: '客户',
 *   dictType: 'customer_list',
 *   filterable: true,
 *   remote: true,
 *   remoteParam: 'customerName'
 * }
 *
 * // 值变化回调
 * {
 *   type: 'select',
 *   prop: 'provinceId',
 *   label: '省份',
 *   dictType: 'province_list',
 *   change: ({ formData, value }) => {
 *     formData.cityId = '' // 清空城市
 *   }
 * }
 * ```
 */
export type SelectComponentDictType = ComponentBase & {
  type: "select"; // 组件类型
  dictType: string; // 字典类型编码，从 DictManager 获取选项
  options?: Array<{ label: string; value: any }>; // 额外选项列表，会追加到字典选项后面
  filterable?: boolean; // 是否可搜索（本地过滤）
  remote?: boolean; // 是否远程搜索（配合 remoteParam 使用）
  remoteParam?: string; // 远程搜索参数名，搜索关键词会作为此参数传递
  multiple?: boolean; // 是否多选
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
  }) => void; // 值变化回调，pageData 为页面数据，formData 为表单数据，value 为当前选中值，dictItem 为当前选中的字典项
};

/**
 * 下拉选择组件联合类型
 * @description 下拉选择的两种配置方式
 */
export type SelectType = SelectComponentOptions | SelectComponentDictType;

/**
 * 日期组件
 * @description 日期/日期时间/日期范围选择器
 *
 * @example
 * ```ts
 * // 日期选择
 * { type: 'date', prop: 'birthday', label: '生日' }
 *
 * // 日期时间选择
 * { type: 'date', prop: 'createTime', label: '创建时间', dateType: 'datetime' }
 *
 * // 日期范围选择
 * { type: 'date', prop: 'dateRange', label: '日期范围', dateType: 'daterange' }
 * ```
 */
export type DateComponent = ComponentBase & {
  type: "date"; // 组件类型
  dateType?:
    | "date"
    | "datetime"
    | "daterange"
    | "datetimerange"
    | "month"
    | "year"
    | "week"; // 日期类型：日期、日期时间、日期范围、日期时间范围、月份、年份、周
};

/**
 * 时间组件
 * @description 时间选择器
 *
 * @example
 * ```ts
 * { type: 'time', prop: 'startTime', label: '开始时间', timeFormat: 'HH:mm' }
 * ```
 */
export type TimeComponent = ComponentBase & {
  type: "time"; // 组件类型
  timeFormat?: "HH:mm:ss" | "HH:mm" | "mm:ss"; // 时间格式
};

/**
 * 单选组件（直接传入 options）
 * @description 通过 options 数组配置选项
 *
 * @example
 * ```ts
 * {
 *   type: 'radio',
 *   prop: 'gender',
 *   label: '性别',
 *   options: [
 *     { label: '男', value: '1' },
 *     { label: '女', value: '2' }
 *   ]
 * }
 * ```
 */
export type RadioComponentOptions = ComponentBase & {
  type: "radio"; // 组件类型
  options: Array<{ label: string; value: any }>; // 选项列表
};

/**
 * 单选组件（字典类型）
 * @description 通过 dictType 从字典获取选项
 *
 * @example
 * ```ts
 * { type: 'radio', prop: 'status', label: '状态', dictType: 'sys_status' }
 * ```
 */
export type RadioComponentDictType = ComponentBase & {
  type: "radio"; // 组件类型
  dictType: string; // 字典类型编码
  options?: Array<{ label: string; value: any }>; // 额外选项列表
};

/**
 * 上传组件
 * @description 文件上传，支持普通上传和卡片式上传
 *
 * @example
 * ```ts
 * {
 *   type: 'upload',
 *   prop: 'files',
 *   label: '附件',
 *   uploadConfigList: [
 *     { prop: 'avatar', label: '头像', limit: 1, accept: 'image/*' }
 *   ]
 * }
 * ```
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
  }>; // 上传配置列表
};

/**
 * 富文本编辑器组件
 * @description 富文本编辑器
 *
 * @example
 * ```ts
 * { type: 'editor', prop: 'content', label: '内容', span: 24 }
 * ```
 */
export type EditorComponent = ComponentBase & {
  type: "editor"; // 组件类型
};

/**
 * 分割线组件
 * @description 用于表单分组的分割线
 *
 * @example
 * ```ts
 * { type: 'line', label: '基本信息' }
 * { type: 'line', label: '其他信息', btnTitle: '添加', btnClick: () => handleAdd() }
 * ```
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
 *
 * @example
 * ```ts
 * { type: 'addableInputGroup', prop: 'contacts', label: '联系人' }
 * ```
 */
export type AddableInputGroup = ComponentBase & {
  type: "addableInputGroup"; // 组件类型
};

/**
 * 输入组组件
 * @description 固定的输入组
 *
 * @example
 * ```ts
 * {
 *   type: 'inputGroup',
 *   prop: 'address',
 *   label: '地址',
 *   children: [
 *     { type: 'input', prop: 'province', label: '省' },
 *     { type: 'input', prop: 'city', label: '市' }
 *   ]
 * }
 * ```
 */
export type InputGroup = ComponentBase & {
  type: "inputGroup"; // 组件类型
  children: { type: "input" | "textarea"; prop: string; label: string }[]; // 子输入项配置
};

/**
 * 带变化回调的下拉选择组件
 * @description 选择变化时触发回调
 *
 * @example
 * ```ts
 * {
 *   type: 'selectChange',
 *   prop: 'category',
 *   label: '分类',
 *   dictType: 'category_list',
 *   change: ({ formData, value }) => {
 *     formData.subCategory = ''
 *   }
 * }
 * ```
 */
export type SelectChange = ComponentBase & {
  type: "selectChange"; // 组件类型
  dictType: string; // 字典类型编码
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
  }) => void; // 值变化回调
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
  }) => void; // 组件挂载回调
};

// ============================================================
// 配置项类型
// ============================================================

/**
 * 权限配置
 * @description 各操作按钮的权限码配置，配合 v-hasPermi 指令使用
 *
 * @example
 * ```ts
 * import { definePermissions } from 'vue-admin-kit'
 *
 * const permissions = definePermissions({
 *   add: ['system:user:add'],
 *   edit: ['system:user:edit'],
 *   delete: ['system:user:remove'],
 *   export: ['system:user:export'],
 * })
 *
 * // 在操作按钮中使用
 * {
 *   title: '新增',
 *   hasPermi: permissions.add,
 *   onClick: () => handleAdd()
 * }
 * ```
 */
export interface PermissionConfig {
  add?: string[]; // 新增权限码
  edit?: string[]; // 编辑权限码
  delete?: string[]; // 删除权限码
  detail?: string[]; // 详情权限码
  batchDelete?: string[]; // 批量删除权限码
  export?: string[]; // 导出权限码
  import?: string[]; // 导入权限码
  template?: string[]; // 模板下载权限码
  [key: string]: string[] | undefined; // 其他自定义权限码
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
 * @description 搜索栏表单项配置，用于 defineSearchConfig
 *
 * @example
 * ```ts
 * import { defineSearchConfig } from 'vue-admin-kit'
 *
 * const searchConfig = defineSearchConfig([
 *   { type: 'input', prop: 'customerName', label: '客户名称' },
 *   { type: 'select', prop: 'status', label: '状态', dictType: 'sys_status' },
 *   {
 *     type: 'date',
 *     prop: 'createTime',
 *     label: '创建时间',
 *     dateType: 'daterange'
 *   },
 *   // 条件显示
 *   {
 *     type: 'input',
 *     prop: 'remark',
 *     label: '备注',
 *     show: (params) => params.status === '1'
 *   }
 * ])
 * ```
 */
export type SearchConfigItem = BaseConfigItem & {
  show?: boolean | ((params: { [key: string]: any }) => boolean); // 显示条件，支持布尔值或函数，函数参数为当前搜索参数
  span?: number; // 栅格占位格数，默认 8（三分之一行）
  filterable?: boolean; // 是否可搜索（用于 select 组件）
  labelWidth?: string | number; // 标签宽度，如 '100px' 或 100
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
 * @description 新增/编辑表单项配置，用于 defineFormConfig
 *
 * @example
 * ```ts
 * import { defineFormConfig } from 'vue-admin-kit'
 *
 * const formConfig = defineFormConfig([
 *   { type: 'input', prop: 'name', label: '名称', required: true },
 *   { type: 'select', prop: 'status', label: '状态', dictType: 'sys_status' },
 *   {
 *     type: 'number',
 *     prop: 'price',
 *     label: '价格',
 *     min: 0,
 *     precision: 2,
 *     suffix: '元'
 *   },
 *   { type: 'textarea', prop: 'remark', label: '备注', span: 24, rows: 4 },
 *   // 条件显示
 *   {
 *     type: 'input',
 *     prop: 'reason',
 *     label: '原因',
 *     show: ({ formData }) => formData.status === '0'
 *   },
 *   // 分割线
 *   { type: 'line', label: '其他信息' }
 * ])
 * ```
 */
export type FormConfigItem = BaseConfigItem & {
  show?: boolean | ((context: FormVisibilityContext) => boolean); // 显示条件，支持布尔值或函数，函数参数包含 pageData 和 formData
};

/**
 * 表单对话框配置项
 * @description 对话框表单项配置
 */
export type FormDialogConfigItem = FormConfigItem & {};

type VxeColumn = NonNullable<VxeGridProps["columns"]>[number];

// ============================================================
// 标签渲染类型
// ============================================================

/**
 * Element Plus Tag 类型
 * @description Tag 组件的类型枚举
 */
export type TagType = "primary" | "success" | "warning" | "danger" | "info";

/**
 * 标签项类型（对象格式，支持 Element Plus Tag 所有属性）
 *
 * @example
 * ```ts
 * const tag: TagItem = { label: 'VIP', type: 'success', effect: 'dark' }
 * ```
 */
export interface TagItem extends Partial<TagProps> {
  label: string; // 标签文本（必填）
}

/**
 * 标签数据类型
 * @description 支持字符串、字符串数组、对象数组三种格式
 */
export type TagData = string | string[] | TagItem[];

/**
 * 标签渲染配置（继承 Element Plus Tag 所有属性作为默认值）
 * @description 配置标签的渲染方式
 *
 * Element Plus Tag 支持的属性（参考 https://element-plus.org/zh-CN/component/tag）：
 * - type: 'primary' | 'success' | 'warning' | 'danger' | 'info' - 类型
 * - size: 'large' | 'default' | 'small' - 尺寸
 * - effect: 'dark' | 'light' | 'plain' - 主题
 * - closable: boolean - 是否可关闭
 * - disableTransitions: boolean - 是否禁用渐变动画
 * - hit: boolean - 是否有边框描边
 * - color: string - 背景色
 * - round: boolean - 是否圆形标签
 *
 * @example
 * ```ts
 * // 静态标签
 * const config: TagConfig = {
 *   data: [{ label: 'VIP', type: 'success' }]
 * }
 *
 * // 从字段读取
 * const config: TagConfig = { field: 'tagList' }
 *
 * // 按文本映射类型
 * const config: TagConfig = {
 *   field: 'riskTags',
 *   typeMap: { '高风险': 'danger', 'VIP': 'success' }
 * }
 * ```
 */
export interface TagConfig extends Partial<TagProps> {
  data?: TagData; // 静态标签数据，直接渲染（优先级高于 field）
  field?: string; // 标签数据来源字段，默认使用当前列的 field
  labelKey?: string; // 标签文本字段名，默认 'label'（用于对象数组格式）
  typeKey?: string; // 标签类型字段名，默认 'type'（用于对象数组格式）
  typeMap?: Record<string, TagType>; // 按标签文本映射类型
  propsMap?: Record<string, Partial<TagProps>>; // 按标签文本映射完整 Tag 属性
  max?: number; // 最大显示数量
}

/**
 * 列配置项
 * @description 扩展 vxe-table 列配置，用于 defineColumnsConfig
 *
 * @example
 * ```ts
 * import { defineColumnsConfig } from 'vue-admin-kit'
 *
 * const columnsConfig = defineColumnsConfig([
 *   { type: 'checkbox', width: 50 },
 *   { type: 'seq', title: '序号', width: 60 },
 *   { field: 'name', title: '名称', minWidth: 120 },
 *   // 字典列（自动转换显示）
 *   { field: 'status', title: '状态', dictType: 'sys_status', displayType: 'tag' },
 *   // 条件显示
 *   {
 *     field: 'remark',
 *     title: '备注',
 *     show: ({ pageData }) => pageData.params?.showRemark
 *   },
 *   // 标签列
 *   {
 *     field: 'customerName',
 *     title: '客户名称',
 *     tags: { field: 'tagList', typeMap: { 'VIP': 'success' } }
 *   }
 * ])
 * ```
 */
export interface ColumnConfigItem extends VxeColumn {
  dictType?: string; // 字典类型编码，自动将字段值转换为字典标签显示
  displayType?: "text" | "tag"; // 字典列显示类型，'text' 显示纯文本，'tag' 显示带颜色的标签
  show?:
    | boolean
    | (({
        pageData,
        formData,
      }: {
        pageData: pageDataType;
        formData?: Record<string, any>;
      }) => boolean); // 显示条件，支持布尔值或函数，控制列是否显示
  filtersDictType?: string; // 筛选字典类型，用于列筛选功能
  tags?: TagConfig; // 标签渲染配置，在单元格内容后追加显示标签，支持静态数据或从 row 字段读取
}
