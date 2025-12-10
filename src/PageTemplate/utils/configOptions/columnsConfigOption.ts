/*
 * @Date: 2025-12-04 14:05:52
 * @LastEditTime: 2025-12-10 08:33:08
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/utils/configOptions/columnsConfigOption.ts
 * @Description: 表格列配置选项工具（仅提供工具函数，业务数据由项目自行注册）
 */

import type { ColumnConfigItem } from "../../types/index";

/**
 * 创建列配置的辅助函数，将 key 作为 title
 */
export const col = (
  key: string,
  config: Omit<ColumnConfigItem, "title">
): [string, ColumnConfigItem] => [
  key,
  { ...config, title: key } as ColumnConfigItem,
];

/**
 * 单位格式化函数
 * @param unit 单位字符串
 * @example withUnit('元') => 格式化为 "100元"
 */
export const withUnit = (unit: string) => {
  return ({ cellValue }: { cellValue: any }) =>
    cellValue != null && cellValue !== "" ? `${cellValue}${unit}` : "";
};

/**
 * 列配置存储（初始为空，由项目自行注册）
 */
export const baseColumnConfigs = new Map<string, ColumnConfigItem>();

type ColumnKeyItem = string | [string, Partial<ColumnConfigItem>];

/**
 * 根据预注册的列配置键获取列配置
 * @param keys 列配置键数组，支持 string 或 [string, override] 格式
 * @example getColumnConfig(['序号', ['月', { title: '业务月份' }], '方案名称'])
 */
export function getColumnConfig(keys: ColumnKeyItem[]): ColumnConfigItem[];
export function getColumnConfig(
  key: string,
  override?: Partial<ColumnConfigItem>
): ColumnConfigItem | null;
export function getColumnConfig(
  params: string | ColumnKeyItem[],
  globalOverride: Partial<ColumnConfigItem> = {}
): ColumnConfigItem | ColumnConfigItem[] | null {
  if (Array.isArray(params)) {
    const configs: ColumnConfigItem[] = [];

    for (const item of params) {
      let key: string;
      let specificOverride: Partial<ColumnConfigItem> = {};

      if (Array.isArray(item)) {
        key = item[0];
        specificOverride = item[1];
      } else {
        key = item;
      }

      const base = baseColumnConfigs.get(key);
      if (base) {
        configs.push({ ...(base as any), ...specificOverride });
      }
    }
    return configs;
  }

  const base = baseColumnConfigs.get(params);
  if (!base) return null;
  return { ...base, ...globalOverride } as any;
}

/**
 * 注册单个列配置
 * @param key 列配置键名
 * @param config 列配置
 */
export function registerColumnConfig(
  key: string,
  config: ColumnConfigItem
): void {
  baseColumnConfigs.set(key, config);
}

/**
 * 批量注册列配置
 * @param configs 列配置数组 [[key, config], ...]
 * @example
 * registerColumnConfigs([
 *   col('序号', { type: 'seq', minWidth: 100 }),
 *   col('客户名称', { field: 'customerName', minWidth: 400 }),
 * ])
 */
export function registerColumnConfigs(
  configs: [string, ColumnConfigItem][]
): void {
  configs.forEach(([key, config]) => {
    baseColumnConfigs.set(key, config);
  });
}

/**
 * 清空所有列配置
 */
export function clearColumnConfigs(): void {
  baseColumnConfigs.clear();
}
