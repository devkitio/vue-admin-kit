/**
 * @file 配置定义工具函数
 * @description 提供类型安全的配置定义函数
 * @module shared/hooks/usePage/config
 */

import type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
  OperateColumn,
  ConfigOptions,
} from "@/types";
import { getAllComponentTypes } from "@/components/PageTemplate/utils/componentMap";

/**
 * 定义搜索配置
 *
 * @description 创建类型安全的搜索表单配置，支持开发环境下的类型校验
 *
 * @param config - 搜索配置数组
 * @param options - 可选的配置选项（如 labelWidth、gutter 等）
 * @returns 返回包含 config 和 options 的对象
 *
 * @example
 * ```ts
 * const searchConfig = defineSearchConfig([
 *   { prop: 'name', label: '名称', type: 'input' },
 *   { prop: 'status', label: '状态', type: 'select', dictType: 'sys_status' }
 * ], {
 *   labelWidth: '100px',
 *   gutter: 20
 * });
 * ```
 */
export function defineSearchConfig(
  config: SearchConfigItem[],
  options?: ConfigOptions
): { config: SearchConfigItem[]; options: ConfigOptions } {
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
 * @description 创建类型安全的表单配置，支持开发环境下的类型校验
 *
 * @param config - 表单配置数组
 * @param options - 可选的配置选项（如 labelWidth、columns 等）
 * @returns 返回包含 config 和 options 的对象
 *
 * @example
 * ```ts
 * const formConfig = defineFormConfig([
 *   { prop: 'name', label: '名称', type: 'input', required: true, span: 12 },
 *   { prop: 'status', label: '状态', type: 'select', dictType: 'sys_status', span: 12 }
 * ], {
 *   labelWidth: '120px',
 *   columns: 2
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
 * @description 创建类型安全的表格列配置，支持 tags 标签渲染配置
 *
 * @template TConfig - 列配置数组类型
 * @param config - 列配置数组
 * @returns 原样返回配置数组（带类型）
 *
 * @example
 * ```typescript
 * const columnsConfig = defineColumnsConfig([
 *   { type: 'checkbox', width: 50 },
 *   { field: 'name', title: '名称', minWidth: 120 },
 *   {
 *     field: 'customerName',
 *     title: '客户名称',
 *     tags: {
 *       field: 'tagList',
 *       typeMap: { '利宝黑': 'danger', '黑': 'warning' },
 *       max: 3
 *     }
 *   }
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
 * @description 创建类型安全的表格行操作按钮配置
 *
 * @param options - 操作按钮配置数组
 * @returns 原样返回配置数组（带类型）
 *
 * @example
 * ```ts
 * const operateColumns = defineOptionsColumns([
 *   { title: '查看', type: 'info', link: true, onClick: (row) => handleDetail(row) },
 *   { title: '编辑', type: 'primary', link: true, onClick: (row) => handleEdit(row) },
 *   { title: '删除', type: 'danger', link: true, onClick: (row) => handleDelete(row) }
 * ]);
 * ```
 */
export function defineOptionsColumns(options: OperateColumn[]) {
  return options;
}
