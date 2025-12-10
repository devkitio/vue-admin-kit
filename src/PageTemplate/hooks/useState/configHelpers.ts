/**
 * @file 配置定义辅助函数
 * @description 提供类型安全的配置定义函数，带有开发环境校验
 *
 * 本模块导出：
 * - defineSearchConfig: 定义搜索配置
 * - defineFormConfig: 定义表单配置
 * - defineColumnsConfig: 定义列配置
 * - defineOptionsColumns: 定义操作列配置
 * - defineApiConfig: 定义 API 配置
 * - definePermissions: 定义权限配置
 * - mergeOperations: 自动合并 CRUD 操作按钮
 *
 * @example
 * import {
 *   defineSearchConfig,
 *   defineFormConfig,
 *   defineColumnsConfig
 * } from 'vue-admin-kit';
 */

import { getAllComponentTypes } from "../../utils/componentMap";
import { checkPagePermi } from "../../../shared/utils/permission";
import type {
  ColumnConfigItem,
  ConfigOptions,
  FormConfigItem,
  MaybeConfig,
  OperateColumn,
  PermissionConfig,
  SearchConfigItem,
  WrappedConfig,
} from "./types";

// ============================================================
// 配置定义函数
// ============================================================

/**
 * 定义搜索配置
 *
 * @description 创建类型安全的搜索配置，开发环境会校验组件类型
 *
 * @template TConfig - 搜索配置数组类型
 * @param config - 搜索配置数组
 * @param options - 配置选项（如 labelWidth）
 * @returns 包装后的配置对象
 *
 * @example
 * ```typescript
 * const searchConfig = defineSearchConfig([
 *   { type: 'input', prop: 'name', label: '名称' },
 *   { type: 'select', prop: 'status', label: '状态', dictType: 'sys_status' },
 *   { type: 'date', prop: 'createTime', label: '创建时间', dateType: 'daterange' }
 * ], {
 *   labelWidth: '100px'
 * });
 * ```
 */
export function defineSearchConfig<TConfig extends SearchConfigItem[]>(
  config: TConfig,
  options: ConfigOptions = {}
): WrappedConfig<TConfig> {
  if (process.env.NODE_ENV === "development") {
    config.forEach((item, index) => {
      const validTypes = getAllComponentTypes();
      if (!validTypes.includes(item.type)) {
        console.error(
          `搜索配置第${index + 1}项的type "${
            item.type
          }" 无效，支持的类型: ${validTypes.join(", ")}`
        );
      }
    });
  }

  return {
    config,
    options,
  };
}

/**
 * 定义表单配置
 *
 * @description 创建类型安全的表单配置，开发环境会校验组件类型
 *
 * @template TConfig - 表单配置数组类型
 * @param config - 表单配置数组
 * @param options - 配置选项（如 labelWidth、editTitle、addTitle）
 * @returns 包装后的配置对象
 *
 * @example
 * ```typescript
 * const formConfig = defineFormConfig([
 *   { type: 'input', prop: 'name', label: '名称', required: true },
 *   { type: 'select', prop: 'status', label: '状态', dictType: 'sys_status' },
 *   { type: 'textarea', prop: 'remark', label: '备注', span: 24 }
 * ], {
 *   labelWidth: '120px',
 *   editTitle: '编辑【name】',
 *   addTitle: '新增数据'
 * });
 * ```
 */
export function defineFormConfig<TConfig extends FormConfigItem[]>(
  config: TConfig,
  options: ConfigOptions = {}
): WrappedConfig<TConfig> {
  // 开发环境校验组件类型
  if (process.env.NODE_ENV === "development") {
    config.forEach((item, index) => {
      const validTypes = getAllComponentTypes();
      if (!validTypes.includes(item.type)) {
        console.error(
          `表单配置第${index + 1}项的type "${
            item.type
          }" 无效，支持的类型: ${validTypes.join(
            ", "
          )}，表单数据：${JSON.stringify(item)}`
        );
      }
    });
  }

  return {
    config,
    options,
  };
}

/**
 * 定义列配置
 *
 * @description 创建类型安全的表格列配置
 *
 * @template TConfig - 列配置数组类型
 * @param config - 列配置数组
 * @returns 原样返回配置数组（带类型）
 *
 * @example
 * ```typescript
 * const columnsConfig = defineColumnsConfig([
 *   { type: 'checkbox', width: 50 },
 *   { type: 'seq', title: '序号', width: 60 },
 *   { field: 'name', title: '名称', minWidth: 120 },
 *   { field: 'status', title: '状态', dictType: 'sys_status', displayType: 'tag' }
 * ]);
 * ```
 */
export function defineColumnsConfig<TConfig extends ColumnConfigItem[]>(
  config: TConfig
): TConfig {
  return config;
}

/**
 * 定义操作列配置
 *
 * @description 创建类型安全的操作按钮配置
 *
 * @template TOptions - 操作列配置数组类型
 * @param options - 操作列配置数组
 * @returns 原样返回配置数组（带类型）
 *
 * @example
 * ```typescript
 * const operateColumns = defineOptionsColumns([
 *   { type: 'primary', title: '编辑', onClick: handleEdit },
 *   { type: 'danger', title: '删除', onClick: handleDelete }
 * ]);
 * ```
 */
export function defineOptionsColumns<TOptions extends OperateColumn[]>(
  options: TOptions
): TOptions {
  return options;
}

/**
 * 定义 API 配置
 *
 * @description 创建类型安全的 API 配置，开发环境会校验必填项
 *
 * @template T - API 配置类型
 * @param config - API 配置对象
 * @returns 原样返回配置对象（带类型）
 *
 * @example
 * ```typescript
 * const api = defineApiConfig({
 *   list: (params) => request.get('/api/list', { params }),
 *   add: (data) => request.post('/api/add', data),
 *   update: (data) => request.put('/api/update', data),
 *   delete: (id) => request.delete(`/api/delete/${id}`),
 *   detail: (id) => request.get(`/api/detail/${id}`)
 * });
 * ```
 */
export function defineApiConfig<
  T extends {
    list: (...args: any[]) => Promise<any>;
    add?: (...args: any[]) => Promise<any>;
    update?: (...args: any[]) => Promise<any>;
    delete?: (...args: any[]) => Promise<any>;
    detail?: (...args: any[]) => Promise<any>;
    get?: (...args: any[]) => Promise<any>;
    [key: string]: ((...args: any[]) => Promise<any>) | undefined;
  }
>(config: T): T {
  if (process.env.NODE_ENV === "development") {
    if (!config.list) {
      console.error("API配置错误：list 接口是必填的");
    }
    if (typeof config.list !== "function") {
      console.error("API配置错误：list 必须是一个函数");
    }
  }
  return config;
}

/**
 * 定义权限配置
 *
 * @description 创建类型安全的权限配置，开发环境会校验权限码格式
 *
 * @template T - 权限配置类型
 * @param config - 权限配置对象
 * @returns 权限配置对象
 *
 * @example
 * ```typescript
 * const permissions = definePermissions({
 *   add: ['system:user:add'],
 *   edit: ['system:user:edit'],
 *   delete: ['system:user:remove'],
 *   detail: ['system:user:query'],
 *   batchDelete: ['system:user:remove']
 * });
 * ```
 */
export function definePermissions<T extends PermissionConfig>(
  config: T
): PermissionConfig {
  // 开发环境校验权限码格式
  if (process.env.NODE_ENV === "development") {
    // 权限码格式：模块:资源:操作
    const permissionPattern =
      /^([a-zA-Z0-9_-]+|\*):[a-zA-Z0-9_*-]+:[a-zA-Z0-9_*-]+$/;

    Object.entries(config).forEach(([key, value]) => {
      if (value && !Array.isArray(value)) {
        console.error(`权限配置错误：${key} 的值必须是字符串数组`);
      }
      if (value && Array.isArray(value)) {
        value.forEach((permission, index) => {
          if (typeof permission !== "string") {
            console.error(`权限配置错误：${key}[${index}] 必须是字符串`);
          } else if (!permissionPattern.test(permission)) {
            console.warn(
              `权限码格式建议：${permission} 建议使用 "模块:资源:操作" 格式，如 "system:user:add"`
            );
          }
        });
      }
    });
  }

  return config;
}

// ============================================================
// 内部辅助函数
// ============================================================

/**
 * 从搜索配置中提取自动参数
 *
 * @description 根据搜索配置生成初始查询参数对象
 * 每个搜索项的 prop 作为 key，defaultValue 或 null 作为值
 *
 * @param config - 搜索配置（数组或包装对象）
 * @returns 自动生成的参数对象
 *
 * @internal
 */
export const getAutoParams = (config?: MaybeConfig<SearchConfigItem[]>) => {
  const autoParams: Record<string, any> = {};
  if (!config) {
    return autoParams;
  }

  const actualConfig = Array.isArray(config) ? config : config.config;
  actualConfig?.forEach((item) => {
    if (item.prop) {
      autoParams[item.prop] =
        item.defaultValue !== undefined ? item.defaultValue : null;
    }
  });
  return autoParams;
};

/**
 * 自动合并 CRUD 操作按钮
 *
 * @description 根据 API 配置和权限配置，自动生成标准的 CRUD 操作按钮
 * 包括：查看、编辑、删除（行操作）和新增、批量删除（工具栏）
 *
 * 自动生成的按钮会检查：
 * 1. 对应的 API 是否存在
 * 2. 用户是否有对应权限
 * 3. 按钮是否已存在（避免重复）
 *
 * @param data - 页面状态数据
 * @param pageTemplateRef - PageTemplate 组件引用
 * @param api - API 配置对象
 * @param permissions - 权限配置对象
 *
 * @internal
 */
export const mergeOperations = (
  data: any,
  pageTemplateRef: any,
  api?: any,
  permissions?: any
) => {
  Object.assign(data, {
    api,
    permissions,
  });

  if (!data.tableOptions.operateColumns) {
    data.tableOptions.operateColumns = [];
  }

  if (!data.tableOptions.tableOperationConfig) {
    data.tableOptions.tableOperationConfig = [];
  }

  const existingTitles = data.tableOptions.operateColumns.map(
    (col: any) => col.title
  );

  if (
    api?.detail &&
    !existingTitles.includes("查看") &&
    permissions?.detail &&
    checkPagePermi(permissions?.detail)
  ) {
    data.tableOptions.operateColumns.unshift({
      type: "info",
      title: "查看",
      size: "small",
      link: true,
      hasPermi: permissions?.detail,
      onClick: (row: any) => pageTemplateRef.value?.handleDetail(row),
    });
  }

  if (
    api?.update &&
    !existingTitles.includes("编辑") &&
    permissions?.edit &&
    checkPagePermi(permissions?.edit)
  ) {
    data.tableOptions.operateColumns.push({
      type: "primary",
      title: "编辑",
      size: "small",
      link: true,
      hasPermi: permissions?.edit,
      onClick: (row: any) => pageTemplateRef.value?.handleEdit(row),
    });
  }

  if (
    api?.delete &&
    !existingTitles.includes("删除") &&
    permissions?.delete &&
    checkPagePermi(permissions?.delete)
  ) {
    data.tableOptions.operateColumns.push({
      type: "danger",
      title: "删除",
      size: "small",
      link: true,
      hasPermi: permissions?.delete,
      onClick: (row: any) => pageTemplateRef.value?.handleDelete([row]),
    });
  }

  const existingOperationTitles = data.tableOptions.tableOperationConfig.map(
    (col: any) => col.title
  );

  if (
    api?.add &&
    !existingOperationTitles.includes("新增") &&
    checkPagePermi(permissions?.add)
  ) {
    data.tableOptions.tableOperationConfig.unshift({
      type: "primary",
      title: "新增",
      icon: "Plus",
      hasPermi: permissions?.add,
      onClick: () => pageTemplateRef.value?.handleAdd(),
    });
  }

  if (
    api?.delete &&
    !existingOperationTitles.includes("批量删除") &&
    checkPagePermi(permissions?.batchDelete || permissions?.delete)
  ) {
    data.tableOptions.tableOperationConfig.push({
      type: "danger",
      title: "批量删除",
      icon: "Delete",
      hasPermi: permissions?.batchDelete || permissions?.delete,
      disabled: () => data.checkTableData?.length === 0,
      onClick: () => {
        const ids = data.checkTableData.map((item: any) => item.id);
        pageTemplateRef.value?.handleDelete(ids);
      },
    });
  }
};
