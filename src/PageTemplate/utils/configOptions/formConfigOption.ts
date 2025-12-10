/*
 * @Date: 2025-12-04 14:05:52
 * @LastEditTime: 2025-12-10 08:37:53
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/utils/configOptions/formConfigOption.ts
 * @Description: 表单配置选项工具（仅提供工具函数，业务数据由项目自行注册）
 */

import type { FormConfigItem } from "../../types/index";

/**
 * 创建表单配置的辅助函数，将 key 作为 label
 * @param key 配置键名，同时作为 label
 * @param config 表单配置（不含 label）
 */
export const formCol = <T extends Omit<FormConfigItem, "label">>(
  key: string,
  config: T
): [string, T & { label: string }] => [
  key,
  { ...config, label: key } as T & { label: string },
];

/**
 * 表单配置存储（初始为空，由项目自行注册）
 */
export const baseFormConfigs = new Map<string, FormConfigItem>();

type FormKeyItem = string | [string, Partial<FormConfigItem>];

/**
 * 根据预注册的表单配置键获取表单配置
 * @param keys 表单配置键数组，支持 string 或 [string, override] 格式
 * @example getFormConfig(['客户名称', ['价格', { required: true }], '备注'])
 */
export function getFormConfig(keys: FormKeyItem[]): FormConfigItem[];
export function getFormConfig(
  key: string,
  override?: Partial<FormConfigItem>
): FormConfigItem | null;
export function getFormConfig(
  params: string | FormKeyItem[],
  globalOverride: Partial<FormConfigItem> = {}
): FormConfigItem | FormConfigItem[] | null {
  if (Array.isArray(params)) {
    const configs: FormConfigItem[] = [];

    for (const item of params) {
      let key: string;
      let specificOverride: Partial<FormConfigItem> = {};

      if (Array.isArray(item)) {
        key = item[0];
        specificOverride = item[1];
      } else {
        key = item;
      }

      const base = baseFormConfigs.get(key);
      if (base) {
        configs.push({ ...(base as any), ...specificOverride });
      }
    }
    return configs;
  }

  const base = baseFormConfigs.get(params);
  if (!base) return null;
  return { ...base, ...globalOverride } as any;
}

/**
 * 注册单个表单配置
 * @param key 表单配置键名
 * @param config 表单配置
 */
export function registerFormConfig(key: string, config: FormConfigItem): void {
  baseFormConfigs.set(key, config);
}

/**
 * 批量注册表单配置
 * @param configs 表单配置数组 [[key, config], ...]
 * @example
 * registerFormConfigs([
 *   formCol('客户名称', { prop: 'customerName', type: 'input', span: 12 }),
 *   formCol('价格', { prop: 'price', type: 'number', span: 12 }),
 * ])
 */
export function registerFormConfigs(configs: [string, FormConfigItem][]): void {
  configs.forEach(([key, config]) => {
    baseFormConfigs.set(key, config);
  });
}

/**
 * 清空所有表单配置
 */
export function clearFormConfigs(): void {
  baseFormConfigs.clear();
}
