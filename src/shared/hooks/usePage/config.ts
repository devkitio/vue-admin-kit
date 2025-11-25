import type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
} from "@/PageTemplate/types/index";
import type { OperateColumn } from "@/Table/types";
import { getAllComponentTypes } from "@/PageTemplate/utils/componentMap";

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

export function defineColumnsConfig(config: ColumnConfigItem[]) {
  return config;
}

export function defineOptionsColumns(options: OperateColumn[]) {
  return options;
}
