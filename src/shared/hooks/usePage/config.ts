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
 */
export function defineColumnsConfig(config: ColumnConfigItem[]) {
  return config;
}

/**
 * 定义操作列配置
 */
export function defineOptionsColumns(options: OperateColumn[]) {
  return options;
}
