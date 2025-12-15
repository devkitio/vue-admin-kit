/**
 * @file Table 组件类型定义
 * @description 定义 Table 组件使用的所有类型
 * @module types/table
 */

import type {
  TableColumn,
  OperateColumnBase,
  OperateColumnDropdown,
  OperateColumn,
  TableOptions,
  VxeGridType,
  ConfigOptions,
  SizeType,
} from "./base";

// 重导出基础类型
export type {
  TableColumn,
  OperateColumnBase,
  OperateColumnDropdown,
  OperateColumn,
  TableOptions,
  VxeGridType,
};

// 前向声明组件配置类型（避免循环依赖）
type SearchConfigItemLike = any;
type FormConfigItemLike = any;
type ColumnConfigItemLike = any;

// ============================================================
// 页面数据类型
// ============================================================

/**
 * 分页配置
 */
export interface PaginationConfig {
  /** 每页条数选项 */
  pageSizes: number[];
  /** 分页组件尺寸 */
  size: SizeType;
}

/**
 * 查询参数
 */
export interface QueryParams {
  /** 当前页码 */
  pageNum: number;
  /** 每页条数 */
  pageSize: number;
  /** 其他搜索参数 */
  [key: string]: any;
}

/**
 * API 配置
 */
export interface ApiConfig {
  /** 列表查询接口 */
  list: (params: any) => Promise<any>;
  /** 新增接口 */
  add?: (data: any) => Promise<any>;
  /** 更新接口 */
  update?: (data: any) => Promise<any>;
  /** 删除接口 */
  delete?: (ids: any) => Promise<any>;
  /** 详情接口 */
  detail?: (id: any) => Promise<any>;
  /** 其他接口 */
  [key: string]: any;
}

/**
 * 页面级共享数据类型
 * @description 定义 PageTemplate 和 Table 组件共享的数据结构
 */
export interface pageDataType {
  /** 表格配置 */
  tableOptions?: VxeGridType;
  /** 查询参数 */
  params?: QueryParams;
  /** 数据总条数 */
  total?: number;
  /** 是否显示搜索栏 */
  showSearch?: boolean;
  /** 分页组件配置 */
  paginationConfig?: PaginationConfig;
  /** 已选中的表格数据 */
  checkTableData?: any[];
  /** 表格加载状态 */
  loading?: boolean;
  /** API 配置 */
  api?: ApiConfig;
  /** 搜索配置 */
  searchConfig?:
    | SearchConfigItemLike[]
    | {
        config: SearchConfigItemLike[];
        options?: { labelWidth?: string | number };
      };
  /** 表单配置 */
  formConfig?:
    | FormConfigItemLike[]
    | { config: FormConfigItemLike[]; options?: ConfigOptions };
  /** 列配置 */
  columnsConfig?: ColumnConfigItemLike[];
  /** 获取数据函数 */
  getData?: (api: any, callback?: any) => void;
  /** 其他扩展属性 */
  [key: string]: any;
}
