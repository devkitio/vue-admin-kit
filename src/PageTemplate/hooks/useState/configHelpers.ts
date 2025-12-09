/*
 * @Date: 2025-11-25 15:11:48
 * @LastEditTime: 2025-11-25 15:29:03
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/hooks/useState/configHelpers.ts
 * @Description: 配置定义辅助函数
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

// 定义搜索配置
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

export function defineFormConfig<TConfig extends FormConfigItem[]>(
  config: TConfig,
  options: ConfigOptions = {}
): WrappedConfig<TConfig> {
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

export function defineColumnsConfig<TConfig extends ColumnConfigItem[]>(
  config: TConfig
): TConfig {
  return config;
}

export function defineOptionsColumns<TOptions extends OperateColumn[]>(
  options: TOptions
): TOptions {
  return options;
}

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

export function definePermissions<T extends PermissionConfig>(
  config: T
): PermissionConfig {
  if (process.env.NODE_ENV === "development") {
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
