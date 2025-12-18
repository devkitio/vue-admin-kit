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
 * @description 定义分页组件的配置选项
 */
export interface PaginationConfig {
  pageSizes: number[]; // 每页条数选项
  size: SizeType; // 分页组件尺寸
}

/**
 * 查询参数
 * @description 定义列表查询的参数结构
 */
export interface QueryParams {
  pageNum: number; // 当前页码
  pageSize: number; // 每页条数
  [key: string]: any; // 其他搜索参数
}

/**
 * API 配置
 * @description 定义 CRUD 操作的接口配置，用于 defineApiConfig
 *
 * @example
 * ```ts
 * import { defineApiConfig } from 'vue-admin-kit'
 *
 * const api = defineApiConfig({
 *   list: (params) => request.get('/api/users', { params }),
 *   add: (data) => request.post('/api/users', data),
 *   update: (data) => request.put(`/api/users/${data.id}`, data),
 *   delete: (id) => request.delete(`/api/users/${id}`),
 *   detail: (id) => request.get(`/api/users/${id}`),
 *   // 自定义接口
 *   export: (params) => request.get('/api/users/export', { params, responseType: 'blob' }),
 *   batchDelete: (ids) => request.delete('/api/users/batch', { data: { ids } })
 * })
 * ```
 */
export interface ApiConfig {
  /** 列表查询接口（必填） */
  list: (params: any) => Promise<any>;
  /** 新增接口 */
  add?: (data: any) => Promise<any>;
  /** 更新接口 */
  update?: (data: any) => Promise<any>;
  /** 删除接口 */
  delete?: (ids: any) => Promise<any>;
  /** 详情接口 */
  detail?: (id: any) => Promise<any>;
  /** 其他自定义接口 */
  [key: string]: any;
}

/**
 * 页面级共享数据类型
 * @description 定义 PageTemplate 和 Table 组件共享的数据结构
 */
export interface pageDataType {
  tableOptions?: VxeGridType; // 表格配置
  params?: QueryParams; // 查询参数
  total?: number; // 数据总条数
  showSearch?: boolean; // 是否显示搜索栏
  paginationConfig?: PaginationConfig; // 分页组件配置
  checkTableData?: any[]; // 已选中的表格数据
  loading?: boolean; // 表格加载状态
  api?: ApiConfig; // API 配置
  searchConfig?: // 搜索配置
  | SearchConfigItemLike[]
    | {
        config: SearchConfigItemLike[];
        options?: { labelWidth?: string | number };
      };
  formConfig?: // 表单配置
  | FormConfigItemLike[]
    | { config: FormConfigItemLike[]; options?: ConfigOptions };
  columnsConfig?: ColumnConfigItemLike[]; // 列配置
  getData?: (api: any, callback?: any) => void; // 获取数据函数
  [key: string]: any; // 其他扩展属性
}
