/**
 * @file 基础类型定义
 * @description 定义不依赖其他模块的基础类型，作为其他类型的基础
 * @module types/base
 */

import type { VxeGridProps } from "vxe-table";
import type { Ref } from "vue";

// ============================================================
// 通用基础类型
// ============================================================

/**
 * 尺寸类型
 * @description 组件尺寸枚举
 */
export type SizeType = "large" | "default" | "small";

/**
 * 按钮类型
 * @description Element Plus 按钮类型枚举
 */
export type ButtonType =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | ""
  | "text";

/**
 * 标签位置类型
 * @description 表单标签位置枚举
 */
export type LabelPosition = "left" | "right" | "top";

/**
 * 布局方向类型
 * @description 布局方向枚举
 */
export type Direction = "horizontal" | "vertical";

// ============================================================
// Element Plus Tag 类型
// ============================================================

/**
 * Element Plus Tag 类型
 * @description Tag 组件的类型枚举
 */
export type ElTagType =
  | ""
  | "default"
  | "success"
  | "info"
  | "warning"
  | "danger"
  | "primary";

// ============================================================
// 字典相关基础类型
// ============================================================

/**
 * 字典数据选项
 * @description 单个字典项的数据结构，用于 Select、Radio 等组件的选项
 *
 * @example
 * ```ts
 * // 基础用法
 * const options: DictDataOption[] = [
 *   { label: '启用', value: '1' },
 *   { label: '禁用', value: '0' }
 * ]
 *
 * // 带 Tag 样式（用于表格列显示）
 * const statusOptions: DictDataOption[] = [
 *   { label: '启用', value: '1', elTagType: 'success' },
 *   { label: '禁用', value: '0', elTagType: 'danger' }
 * ]
 * ```
 */
export interface DictDataOption {
  label: string; // 显示标签
  value: string | number; // 实际值
  elTagType?: ElTagType; // Element Plus Tag 类型，用于表格列 displayType: 'tag' 时的样式
  elTagClass?: string; // 自定义 Tag CSS 类名
  dictCode?: string | number; // 字典编码（原始数据，可选）
  dictLabel?: string; // 字典标签（原始数据，可选）
  dictValue?: string | number; // 字典值（原始数据，可选）
}

// ============================================================
// 配置选项基础类型
// ============================================================

/**
 * 配置选项
 * @description 表单/搜索配置的通用选项
 *
 * @example
 * ```ts
 * const options: ConfigOptions = {
 *   labelWidth: '120px',
 *   drawerWidth: '600px',
 *   addTitle: '新增用户',
 *   editTitle: '编辑【name】'
 * }
 * ```
 */
export interface ConfigOptions {
  labelWidth?: string | number; // 标签宽度
  drawerWidth?: string | number; // 抽屉宽度（表单）
  detailDrawerWidth?: string | number; // 抽屉宽度（详情）
  labelPosition?: LabelPosition; // 标签位置
  addTitle?: string; // 新增弹窗标题
  gutter?: number; // 表单项间距
  direction?: Direction; // 布局方向
  columns?: number; // 列数
  editTitle?: string; // 编辑弹窗标题（支持变量替换，如 '编辑【name】'）
}

// ============================================================
// 日志器类型
// ============================================================

/**
 * 日志器类型
 * @description 定义日志输出方法
 *
 * @example
 * ```ts
 * const logger: Logger = {
 *   info: (msg, payload) => console.log(`[INFO] ${msg}`, payload),
 *   warn: (msg, payload) => console.warn(`[WARN] ${msg}`, payload),
 *   error: (msg, payload) => console.error(`[ERROR] ${msg}`, payload)
 * }
 * ```
 */
export interface Logger {
  info?: (message: string, payload?: unknown) => void; // 信息日志
  warn?: (message: string, payload?: unknown) => void; // 警告日志
  error: (message: string, payload?: unknown) => void; // 错误日志（必需）
}

// ============================================================
// 操作按钮基础类型
// ============================================================

/**
 * 操作按钮基础配置
 * @description 定义表格操作按钮的属性，用于 defineOperateColumns 和 defineTableOperations
 *
 * @example
 * ```ts
 * import { defineOperateColumns, showWhen } from 'vue-admin-kit'
 *
 * const operateColumns = defineOperateColumns([
 *   {
 *     title: '编辑',
 *     type: 'primary',
 *     link: true,
 *     hasPermi: ['system:user:edit'],
 *     onClick: (row) => handleEdit(row)
 *   },
 *   {
 *     title: '删除',
 *     type: 'danger',
 *     link: true,
 *     hasPermi: ['system:user:remove'],
 *     show: showWhen('status', '0'),
 *     onClick: (row) => handleDelete(row)
 *   }
 * ])
 * ```
 */
export interface OperateColumnBase {
  type?: ButtonType; // 按钮类型，影响颜色样式
  title?: string; // 按钮标题/文字
  hasPermi?: string[]; // 权限码数组，配合 v-hasPermi 使用
  size?: SizeType; // 按钮尺寸
  icon?: string; // 图标名称（Element Plus 图标）
  disabled?: boolean | (() => boolean); // 禁用状态，支持布尔值或函数
  text?: boolean; // 是否为文本按钮样式
  link?: boolean; // 是否为链接样式（推荐用于行内操作）
  onClick?: (row: any) => void; // 点击回调函数，row 为当前行数据
  show?: ((pageData: any, row?: any) => boolean) | boolean; // 显示条件，支持布尔值或函数，函数参数为 pageData 和 row
  fixed?: "left" | "right"; // 固定位置（用于工具栏按钮）
}

/**
 * 下拉分组操作按钮
 * @description 包含子按钮的下拉菜单形式
 *
 * @example
 * ```ts
 * const dropdown: OperateColumnDropdown = {
 *   title: '更多',
 *   dropdown: true,
 *   children: [
 *     { title: '复制', onClick: (row) => handleCopy(row) },
 *     { title: '导出', onClick: (row) => handleExport(row) }
 *   ]
 * }
 * ```
 */
export interface OperateColumnDropdown extends OperateColumnBase {
  dropdown: true; // 标记为下拉分组
  children: OperateColumnBase[]; // 子按钮列表
}

/**
 * 操作按钮配置
 * @description 可以是基础按钮或下拉分组按钮
 */
export type OperateColumn = OperateColumnBase | OperateColumnDropdown;

// ============================================================
// 表格基础类型
// ============================================================

/**
 * 表格列配置（精简版）
 * @description 基础表格列配置
 */
export interface TableColumn {
  field: string; // 列字段名
  title?: string; // 列标题
  visible?: boolean; // 是否可见
  slots?: Record<string, any>; // 插槽配置
}

/**
 * 表格选项配置
 * @description 表格整体配置
 */
export interface TableOptions {
  columns: VxeGridProps<TableColumn>; // 列配置
  operateColumns?: OperateColumn[]; // 行内操作列按钮配置
  tableOperationConfig?: OperateColumn[]; // 表头工具栏左侧按钮配置
  /**
   * 其他高度偏移量（用于补偿额外的 UI 元素高度）
   * 会传递给 calculateHeight 函数的第二个参数
   */
  otherHeight?: number | (() => number);
  [key: string]: any; // 其他自定义配置项
}

/**
 * VXE-Grid 扩展类型
 * @description 扩展 vxe-table 的 Grid 配置
 */
export interface VxeGridType extends VxeGridProps {
  tableOperationConfig?: OperateColumn[]; // 表头工具栏左侧按钮配置
  operateColumns?: OperateColumn[]; // 行内操作列按钮配置
}

// ============================================================
// Vue 响应式类型辅助
// ============================================================

export type { Ref };
