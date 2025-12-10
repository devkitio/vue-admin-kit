/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/usePage/config.ts
 * @Description: 配置定义工具函数
 */
import type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
} from "@/PageTemplate/types/index";
import type { OperateColumn } from "@/Table/types";
import { getAllComponentTypes } from "@/PageTemplate/utils/componentMap";

/**
 * 配置选项接口
 */
export interface ConfigOptions {
  labelWidth?: string | number;
  drawerWidth?: string | number;
  detailDrawerWidth?: string | number;
  labelPosition?: "left" | "right" | "top";
  addTitle?: string;
  gutter?: number;
  direction?: "horizontal" | "vertical";
  columns?: number;
  editTitle?: string;
}

/**
 * 定义搜索配置
 *
 * @description 创建搜索表单配置，支持开发环境下的类型校验
 *
 * @param config - 搜索配置项数组
 * @param options - 可选的配置选项
 * @returns 返回包含 config 和 options 的对象
 *
 * @example
 * ```ts
 * const { config: searchConfig, options: searchOptions } = defineSearchConfig([
 *   { type: 'input', prop: 'name', label: '名称' },
 *   { type: 'select', prop: 'status', label: '状态', dictType: 'sys_normal_disable' }
 * ], {
 *   labelWidth: '100px'
 * });
 * ```
 */
export function defineSearchConfig(
  config: SearchConfigItem[],
  options?: {
    labelWidth?: string | number;
    drawerWidth?: string | number;
    detailDrawerWidth?: string | number;
    labelPosition?: "left" | "right" | "top";
    addTitle?: string;
    gutter?: number;
  }
): { config: SearchConfigItem[]; options: ConfigOptions };
export function defineSearchConfig(
  config: SearchConfigItem[],
  options?: ConfigOptions
) {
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
    options: options || {},
  };
}

/**
 * 定义表单配置
 *
 * @description 创建表单配置，支持开发环境下的类型校验
 *
 * @param config - 表单配置项数组
 * @param options - 可选的配置选项
 * @returns 返回包含 config 和 options 的对象
 *
 * @example
 * ```ts
 * const { config: formConfig, options: formOptions } = defineFormConfig([
 *   { type: 'input', prop: 'name', label: '名称', required: true },
 *   { type: 'select', prop: 'status', label: '状态', dictType: 'sys_normal_disable' }
 * ], {
 *   labelWidth: '120px',
 *   addTitle: '新增用户',
 *   editTitle: '编辑【name】'
 * });
 * ```
 */
export function defineFormConfig(
  config: FormConfigItem[],
  options?: ConfigOptions
) {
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
    options: options || {},
  };
}

/**
 * 定义表格列配置
 *
 * @description 创建表格列配置，提供类型提示
 *
 * @param config - 列配置项数组
 * @returns 原样返回配置数组
 *
 * @example
 * ```ts
 * const columnsConfig = defineColumnsConfig([
 *   { field: 'name', title: '名称' },
 *   { field: 'status', title: '状态', dictType: 'sys_normal_disable' }
 * ]);
 * ```
 */
export function defineColumnsConfig(config: ColumnConfigItem[]) {
  return config;
}

/**
 * 定义操作列配置
 *
 * @description 创建表格操作列配置，提供类型提示
 *
 * @param options - 操作列配置数组
 * @returns 原样返回配置数组
 *
 * @example
 * ```ts
 * const operateColumns = defineOptionsColumns([
 *   { title: '编辑', type: 'primary', link: true, onClick: (row) => handleEdit(row) },
 *   { title: '删除', type: 'danger', link: true, onClick: (row) => handleDelete(row) }
 * ]);
 * ```
 */
export function defineOptionsColumns(options: OperateColumn[]) {
  return options;
}
