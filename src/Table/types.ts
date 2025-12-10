/**
 * @file Table 组件类型定义
 * @description 定义 Table 组件使用的所有类型
 *
 * 包含：
 * - TableColumn: 表格列配置
 * - OperateColumn: 操作按钮配置
 * - TableOptions: 表格选项配置
 * - VxeGridType: VXE-Table 扩展类型
 * - pageDataType: 页面级共享数据类型
 *
 * @example
 * import type { TableColumn, OperateColumn, pageDataType } from 'vue-admin-kit';
 */

import { VxeGridProps } from "vxe-table";
import {
  SearchConfigItem,
  FormConfigItem,
  type ColumnConfigItem,
} from "@/PageTemplate/types/index";
import { ConfigOptions } from "@/shared/hooks/usePage";

// ============================================================
// 表格列类型
// ============================================================

/**
 * 表格列配置（精简版）
 * @description 定义表格列的基本属性
 */
export interface TableColumn {
  /** 列字段名（对应数据对象的 key） */
  field: string;
  /** 列标题 */
  title?: string;
  /** 是否可见 */
  visible?: boolean;
  /** 插槽配置（按名称映射渲染函数/插槽名） */
  slots?: Record<string, any>;
}

// ============================================================
// 操作按钮类型
// ============================================================

/**
 * 操作按钮基础配置
 * @description 定义表格操作按钮的属性
 *
 * @example
 * ```typescript
 * const button: OperateColumnBase = {
 *   type: 'primary',
 *   title: '编辑',
 *   icon: 'Edit',
 *   hasPermi: ['system:user:edit'],
 *   onClick: (row) => handleEdit(row)
 * };
 * ```
 */
export interface OperateColumnBase {
  /**
   * 按钮类型
   * @description 对应 Element Plus Button 的 type
   */
  type?:
    | "default"
    | "primary"
    | "success"
    | "warning"
    | "danger"
    | "info"
    | ""
    | "text";

  /** 按钮标题/文字 */
  title?: string;

  /**
   * 权限码数组
   * @description 满足任一权限码则显示按钮
   */
  hasPermi?: string[];

  /** 按钮尺寸 */
  size?: "large" | "default" | "small";

  /** 图标名称（Element Plus 图标） */
  icon?: string;

  /**
   * 禁用状态
   * @description 支持布尔值或返回布尔值的函数
   */
  disabled?: boolean | (() => boolean);

  /** 是否为文本按钮样式 */
  text?: boolean;

  /** 是否为链接样式 */
  link?: boolean;

  /**
   * 点击回调函数
   * @param row - 当前行数据（行操作按钮）或 pageData（工具栏按钮）
   */
  onClick?: (row: any) => void;

  /**
   * 显示条件
   * @description 控制按钮是否显示，支持布尔值或函数
   * @param pageData - 页面共享数据
   * @param row - 当前行数据（仅行操作按钮）
   */
  show?: (pageData: pageDataType, row?: any) => boolean | boolean;

  /**
   * 固定位置
   * @description 用于工具栏按钮，固定在左侧或右侧
   */
  fixed?: "left" | "right";
}

/**
 * 下拉分组操作按钮
 * @description 包含子按钮的下拉菜单形式
 */
type OperateColumnDropdown = OperateColumnBase & {
  /** 标记为下拉分组 */
  dropdown: true;
  /** 子按钮列表 */
  children: OperateColumnBase[];
};

/**
 * 操作按钮配置
 * @description 可以是基础按钮或下拉分组按钮
 */
export type OperateColumn = OperateColumnBase | OperateColumnDropdown;

// ============================================================
// 表格选项类型
// ============================================================

/**
 * 表格选项配置
 * @description 定义表格的完整配置选项
 */
export interface TableOptions {
  /** 列配置（与 vxe-grid 的 columns 对齐） */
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
 * @description 在 VxeGridProps 基础上扩展操作按钮配置
 */
export interface VxeGridType extends VxeGridProps {
  /** 表头工具栏左侧按钮配置 */
  tableOperationConfig?: OperateColumn[];
  /** 行内操作列按钮配置 */
  operateColumns?: OperateColumn[];
}

// ============================================================
// 页面数据类型
// ============================================================

/**
 * 页面级共享数据类型
 * @description 定义 PageTemplate 和 Table 组件共享的数据结构
 *
 * 通过 provide/inject 在组件树中共享，包含：
 * - 表格配置和数据
 * - 分页参数
 * - 搜索/表单配置
 * - API 配置
 * - 加载状态
 *
 * @example
 * ```typescript
 * const pageData: pageDataType = {
 *   params: { pageNum: 1, pageSize: 10 },
 *   total: 0,
 *   loading: false,
 *   api: { list: getListApi },
 *   tableOptions: {
 *     operateColumns: [...]
 *   }
 * };
 * ```
 */
export interface pageDataType {
  /** 表格配置（含 vxe-grid 扩展） */
  tableOptions?: VxeGridType;

  /**
   * 查询参数
   * @description 包含分页参数和搜索条件
   */
  params?: {
    /** 当前页码 */
    pageNum: number;
    /** 每页条数 */
    pageSize: number;
    /** 其他搜索参数 */
    [key: string]: any;
  };

  /** 数据总条数 */
  total?: number;

  /** 是否显示搜索栏 */
  showSearch?: boolean;

  /**
   * 分页组件配置
   */
  paginationConfig?: {
    /** 每页条数选项 */
    pageSizes: number[];
    /** 分页组件尺寸 */
    size: "large" | "default" | "small";
  };

  /** 已选中的表格数据 */
  checkTableData?: any[];

  /** 表格加载状态 */
  loading?: boolean;

  /**
   * API 配置
   * @description 至少需要包含 list 接口
   */
  api?: {
    /** 列表查询接口 */
    list: (params: any) => Promise<any>;
    /** 其他接口 */
    [key: string]: any;
  };

  /**
   * 搜索配置
   * @description 支持数组或带选项的对象格式
   */
  searchConfig?:
    | SearchConfigItem[]
    | {
        config: SearchConfigItem[];
        options?: { labelWidth?: string | number };
      };

  /**
   * 表单配置
   * @description 支持数组或带选项的对象格式
   */
  formConfig?:
    | FormConfigItem[]
    | { config: FormConfigItem[]; options?: ConfigOptions };

  /** 列配置（源配置） */
  columnsConfig?: ColumnConfigItem[];

  /** 获取数据函数（内部使用） */
  getData?: (api: any, callback?: any) => void;

  /** 其他扩展属性 */
  [key: string]: any;
}
