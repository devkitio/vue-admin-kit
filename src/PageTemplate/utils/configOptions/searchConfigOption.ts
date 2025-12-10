/*
 * @Date: 2025-12-04 14:05:52
 * @LastEditTime: 2025-12-10 11:30:00
 * @FilePath: /PageTemplate/src/PageTemplate/utils/configOptions/searchConfigOption.ts
 * @Description: 搜索配置选项工具（仅提供工具函数，业务数据由项目自行注册）
 */

import type { SearchConfigItem } from "../../types/index";

/**
 * 创建搜索配置的辅助函数，将 key 作为 label
 */
export const searchCol = <T extends Omit<SearchConfigItem, "label">>(
  key: string,
  config: T
): [string, T & { label: string }] => [
  key,
  { ...config, label: key } as T & { label: string },
];

/**
 * 搜索配置存储（初始为空，由项目自行注册）
 */
export const baseSearchConfigs = new Map<string, SearchConfigItem>();

type SearchKeyItem = string | [string, Partial<SearchConfigItem>];

/**
 * 根据预注册的搜索配置键获取搜索配置
 * @param keys 搜索配置键数组，支持 string 或 [string, override] 格式
 * @example getSearchConfig(['客户名称', ['方案名称', { span: 12 }]])
 */
export function getSearchConfig(keys: SearchKeyItem[]): SearchConfigItem[];
export function getSearchConfig(
  key: string,
  override?: Partial<SearchConfigItem>
): SearchConfigItem | null;
export function getSearchConfig(
  params: string | SearchKeyItem[],
  globalOverride: Partial<SearchConfigItem> = {}
): SearchConfigItem | SearchConfigItem[] | null {
  if (Array.isArray(params)) {
    const configs: SearchConfigItem[] = [];

    for (const item of params) {
      let key: string;
      let specificOverride: Partial<SearchConfigItem> = {};

      if (Array.isArray(item)) {
        key = item[0];
        specificOverride = item[1];
      } else {
        key = item;
      }

      const base = baseSearchConfigs.get(key);
      if (base) {
        configs.push({ ...(base as any), ...specificOverride });
      }
    }
    return configs;
  }

  const base = baseSearchConfigs.get(params);
  if (!base) return null;
  return { ...base, ...globalOverride } as any;
}

/**
 * 注册单个搜索配置
 */
export function registerSearchConfig(
  key: string,
  config: SearchConfigItem
): void {
  baseSearchConfigs.set(key, config);
}

/**
 * 批量注册搜索配置
 */
export function registerSearchConfigs(
  configs: [string, SearchConfigItem][]
): void {
  configs.forEach(([key, config]) => {
    baseSearchConfigs.set(key, config);
  });
}

/**
 * 清空所有搜索配置
 */
export function clearSearchConfigs(): void {
  baseSearchConfigs.clear();
}
