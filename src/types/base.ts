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

/** 尺寸类型 */
export type SizeType = "large" | "default" | "small";

/** 按钮类型 */
export type ButtonType =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | ""
  | "text";

/** 标签位置类型 */
export type LabelPosition = "left" | "right" | "top";

/** 布局方向类型 */
export type Direction = "horizontal" | "vertical";

// ============================================================
// Element Plus Tag 类型
// ============================================================

/** Element Plus Tag 类型 */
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
 * @description 单个字典项的数据结构
 */
export interface DictDataOption {
  /** 显示标签 */
  label: string;
  /** 实际值 */
  value: string | number;
  /** Element Plus Tag 类型（用于表格展示） */
  elTagType?: ElTagType;
  /** 自定义 Tag CSS 类名 */
  elTagClass?: string;
  /** 字典编码（原始数据） */
  dictCode?: string | number;
  /** 字典标签（原始数据） */
  dictLabel?: string;
  /** 字典值（原始数据） */
  dictValue?: string | number;
}

// ============================================================
// 配置选项基础类型
// ============================================================

/**
 * 配置选项
 * @description 表单/搜索配置的通用选项
 */
export interface ConfigOptions {
  /** 标签宽度 */
  labelWidth?: string | number;
  /** 抽屉宽度（表单） */
  drawerWidth?: string | number;
  /** 抽屉宽度（详情） */
  detailDrawerWidth?: string | number;
  /** 标签位置 */
  labelPosition?: LabelPosition;
  /** 新增弹窗标题 */
  addTitle?: string;
  /** 表单项间距 */
  gutter?: number;
  /** 布局方向 */
  direction?: Direction;
  /** 列数 */
  columns?: number;
  /** 编辑弹窗标题（支持变量替换，如 '编辑【name】'） */
  editTitle?: string;
}

// ============================================================
// 日志器类型
// ============================================================

/**
 * 日志器类型
 * @description 定义日志输出方法
 */
export interface Logger {
  info?: (message: string, payload?: unknown) => void;
  warn?: (message: string, payload?: unknown) => void;
  error: (message: string, payload?: unknown) => void;
}

// ============================================================
// 操作按钮基础类型
// ============================================================

/**
 * 操作按钮基础配置
 * @description 定义表格操作按钮的属性
 */
export interface OperateColumnBase {
  /** 按钮类型 */
  type?: ButtonType;
  /** 按钮标题/文字 */
  title?: string;
  /** 权限码数组 */
  hasPermi?: string[];
  /** 按钮尺寸 */
  size?: SizeType;
  /** 图标名称 */
  icon?: string;
  /** 禁用状态 */
  disabled?: boolean | (() => boolean);
  /** 是否为文本按钮样式 */
  text?: boolean;
  /** 是否为链接样式 */
  link?: boolean;
  /** 点击回调函数 */
  onClick?: (row: any) => void;
  /** 显示条件 */
  show?: ((pageData: any, row?: any) => boolean) | boolean;
  /** 固定位置 */
  fixed?: "left" | "right";
}

/**
 * 下拉分组操作按钮
 * @description 包含子按钮的下拉菜单形式
 */
export interface OperateColumnDropdown extends OperateColumnBase {
  /** 标记为下拉分组 */
  dropdown: true;
  /** 子按钮列表 */
  children: OperateColumnBase[];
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
 */
export interface TableColumn {
  /** 列字段名 */
  field: string;
  /** 列标题 */
  title?: string;
  /** 是否可见 */
  visible?: boolean;
  /** 插槽配置 */
  slots?: Record<string, any>;
}

/**
 * 表格选项配置
 */
export interface TableOptions {
  /** 列配置 */
  columns: VxeGridProps<TableColumn>;
  /** 行内操作列按钮配置 */
  operateColumns?: OperateColumn[];
  /** 表头工具栏左侧按钮配置 */
  tableOperationConfig?: OperateColumn[];
  /** 其他自定义配置项 */
  [key: string]: any;
}

/**
 * VXE-Grid 扩展类型
 */
export interface VxeGridType extends VxeGridProps {
  /** 表头工具栏左侧按钮配置 */
  tableOperationConfig?: OperateColumn[];
  /** 行内操作列按钮配置 */
  operateColumns?: OperateColumn[];
}

// ============================================================
// Vue 响应式类型辅助
// ============================================================

export type { Ref };
