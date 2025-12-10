/**
 * @file 搜索配置选项工具
 * @description 提供搜索表单配置的注册、获取、管理功能
 *
 * 本模块采用"注册-使用"模式：
 * 1. 项目启动时通过 registerSearchConfigs 注册通用搜索配置
 * 2. 页面中通过 getSearchConfig 按名称获取配置
 *
 * 这种模式的优点：
 * - 搜索配置集中管理，便于维护
 * - 避免重复定义相同的搜索项配置
 * - 支持覆盖和扩展
 *
 * @example
 * // 1. 在项目初始化时注册搜索配置
 * registerSearchConfigs([
 *   searchCol('客户名称', { prop: 'customerName', type: 'input' }),
 *   searchCol('状态', { prop: 'status', type: 'select', dictType: 'sys_status' })
 * ]);
 *
 * // 2. 在页面中使用
 * const searchConfig = getSearchConfig(['客户名称', '状态']);
 */

import type { SearchConfigItem } from "../../types/index";

// ============================================================
// 辅助函数
// ============================================================

/**
 * 创建搜索配置的辅助函数
 *
 * @description 将 key 作为 label，简化搜索配置的编写
 * 使用泛型保留原始配置的类型信息
 *
 * @template T - 搜索配置类型（不含 label）
 * @param key - 配置键名，同时作为 label
 * @param config - 搜索配置对象（不需要包含 label）
 * @returns 元组 [key, config]，用于 registerSearchConfigs
 *
 * @example
 * ```typescript
 * // 输入框搜索
 * searchCol('客户名称', { prop: 'customerName', type: 'input' })
 *
 * // 下拉选择搜索
 * searchCol('状态', { prop: 'status', type: 'select', dictType: 'sys_status' })
 *
 * // 远程搜索
 * searchCol('供应商', {
 *   prop: 'supplierId',
 *   type: 'select',
 *   dictType: 'supplier_list',
 *   filterable: true,
 *   remote: true
 * })
 * ```
 */
export const searchCol = <T extends Omit<SearchConfigItem, "label">>(
  key: string,
  config: T
): [string, T & { label: string }] => [
  key,
  { ...config, label: key } as T & { label: string },
];

// ============================================================
// 配置存储
// ============================================================

/**
 * 搜索配置存储 Map
 * @description 存储所有已注册的搜索配置，key 为配置名称，value 为配置对象
 * 初始为空，由项目在启动时自行注册
 */
export const baseSearchConfigs = new Map<string, SearchConfigItem>();

/**
 * 搜索配置键类型
 * @description 支持两种格式：
 * - string: 直接使用注册的配置
 * - [string, override]: 使用注册的配置并覆盖部分属性
 */
type SearchKeyItem = string | [string, Partial<SearchConfigItem>];

// ============================================================
// 获取配置
// ============================================================

/**
 * 根据预注册的搜索配置键获取搜索配置（数组形式）
 *
 * @param keys - 搜索配置键数组
 * @returns 搜索配置数组
 */
export function getSearchConfig(keys: SearchKeyItem[]): SearchConfigItem[];

/**
 * 根据预注册的搜索配置键获取单个搜索配置
 *
 * @param key - 搜索配置键名
 * @param override - 可选的覆盖配置
 * @returns 搜索配置对象，未找到返回 null
 */
export function getSearchConfig(
  key: string,
  override?: Partial<SearchConfigItem>
): SearchConfigItem | null;

/**
 * 根据预注册的搜索配置键获取搜索配置
 *
 * @description 支持两种调用方式：
 * 1. 传入数组，批量获取多个搜索配置
 * 2. 传入字符串，获取单个搜索配置
 *
 * @param params - 配置键或配置键数组
 * @param globalOverride - 全局覆盖配置（仅单个获取时有效）
 * @returns 搜索配置或搜索配置数组
 *
 * @example
 * ```typescript
 * // 批量获取
 * const searchConfig = getSearchConfig([
 *   '客户名称',
 *   '状态',
 *   ['创建时间', { span: 12 }]  // 覆盖 span
 * ]);
 *
 * // 单个获取
 * const nameConfig = getSearchConfig('客户名称');
 *
 * // 单个获取并覆盖
 * const customConfig = getSearchConfig('客户名称', { placeholder: '请输入' });
 * ```
 */
export function getSearchConfig(
  params: string | SearchKeyItem[],
  globalOverride: Partial<SearchConfigItem> = {}
): SearchConfigItem | SearchConfigItem[] | null {
  // 数组形式：批量获取
  if (Array.isArray(params)) {
    const configs: SearchConfigItem[] = [];

    for (const item of params) {
      let key: string;
      let specificOverride: Partial<SearchConfigItem> = {};

      // 解析配置项格式
      if (Array.isArray(item)) {
        key = item[0];
        specificOverride = item[1];
      } else {
        key = item;
      }

      // 从存储中获取基础配置
      const base = baseSearchConfigs.get(key);
      if (base) {
        // 合并基础配置和覆盖配置
        configs.push({ ...(base as any), ...specificOverride });
      }
    }
    return configs;
  }

  // 字符串形式：单个获取
  const base = baseSearchConfigs.get(params);
  if (!base) return null;
  return { ...base, ...globalOverride } as any;
}

// ============================================================
// 注册配置
// ============================================================

/**
 * 注册单个搜索配置
 *
 * @description 将搜索配置注册到全局存储中，后续可通过 getSearchConfig 获取
 *
 * @param key - 搜索配置键名（唯一标识）
 * @param config - 搜索配置对象
 *
 * @example
 * ```typescript
 * registerSearchConfig('自定义搜索', {
 *   prop: 'customField',
 *   label: '自定义搜索',
 *   type: 'input'
 * });
 * ```
 */
export function registerSearchConfig(
  key: string,
  config: SearchConfigItem
): void {
  baseSearchConfigs.set(key, config);
}

/**
 * 批量注册搜索配置
 *
 * @description 一次性注册多个搜索配置，通常在项目初始化时调用
 * 推荐配合 searchCol 辅助函数使用
 *
 * @param configs - 搜索配置数组，格式为 [[key, config], ...]
 *
 * @example
 * ```typescript
 * // 在项目的 searchConfigs.ts 中
 * export function setupSearchConfigs() {
 *   registerSearchConfigs([
 *     // 输入框搜索
 *     searchCol('客户名称', { prop: 'customerName', type: 'input' }),
 *     searchCol('手机号', { prop: 'phone', type: 'input' }),
 *
 *     // 下拉选择搜索
 *     searchCol('状态', { prop: 'status', type: 'select', dictType: 'sys_status' }),
 *     searchCol('类型', { prop: 'type', type: 'select', dictType: 'sys_type', filterable: true }),
 *
 *     // 日期范围搜索
 *     searchCol('创建时间', { prop: 'createTime', type: 'date', dateType: 'daterange' })
 *   ]);
 * }
 * ```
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
 *
 * @description 清除所有已注册的搜索配置，主要用于测试或重置场景
 *
 * @example
 * ```typescript
 * // 在测试中重置状态
 * beforeEach(() => {
 *   clearSearchConfigs();
 * });
 * ```
 */
export function clearSearchConfigs(): void {
  baseSearchConfigs.clear();
}
