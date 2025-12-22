/**
 * @file 字典自定义适配器
 * @description 提供自定义字典数据源的适配器管理功能
 * @module shared/utils/dictAdapters
 */

import type { DictAdapterConfig } from "@/types";

// 自定义适配器存储
let _customAdapters: Record<string, DictAdapterConfig> = {};

/**
 * 注册自定义适配器
 *
 * @description 注册自定义字典数据源适配器，用于将非标准数据源转换为字典格式。
 * 注册后可在 Select、Radio 等组件中通过 dictType 引用
 *
 * @param adapters - 适配器配置对象，key 为字典类型名，value 为适配器配置
 *
 * @example
 * ```typescript
 * registerCustomAdapters({
 *   // 用户列表适配器
 *   user_list: {
 *     api: () => getUserList(),
 *     params: () => ({ status: '1' }),
 *     transform: (res) => res.data.map(item => ({
 *       label: item.name,
 *       value: String(item.id)
 *     }))
 *   },
 *   // 部门树适配器
 *   dept_tree: {
 *     api: () => getDeptTree(),
 *     transform: (res) => flattenTree(res.data)
 *   }
 * });
 * ```
 */
export function registerCustomAdapters(
  adapters: Record<string, DictAdapterConfig>
) {
  _customAdapters = { ...adapters };
}

/**
 * 获取指定类型的自定义适配器
 *
 * @description 根据字典类型名获取对应的自定义适配器配置
 *
 * @param dictType - 字典类型名
 * @returns 适配器配置对象，未找到返回 undefined
 *
 * @example
 * ```typescript
 * const adapter = getCustomAdapter('user_list');
 * if (adapter) {
 *   const data = await adapter.api();
 *   const options = adapter.transform(data);
 * }
 * ```
 */
export function getCustomAdapter(
  dictType: string
): DictAdapterConfig | undefined {
  return _customAdapters[dictType];
}

/**
 * 获取所有自定义适配器
 *
 * @description 获取所有已注册的自定义适配器配置
 *
 * @returns 所有适配器配置的对象，key 为字典类型名
 *
 * @example
 * ```typescript
 * const adapters = getAllCustomAdapters();
 * console.log(Object.keys(adapters)); // ['user_list', 'dept_tree', ...]
 * ```
 */
export function getAllCustomAdapters(): Record<string, DictAdapterConfig> {
  return _customAdapters;
}

/**
 * 检查是否存在指定类型的自定义适配器
 *
 * @description 判断指定的字典类型是否已注册自定义适配器
 *
 * @param dictType - 字典类型名
 * @returns 存在返回 true，否则返回 false
 *
 * @example
 * ```typescript
 * if (hasCustomAdapter('user_list')) {
 *   // 使用自定义适配器加载
 * } else {
 *   // 使用默认字典加载
 * }
 * ```
 */
export function hasCustomAdapter(dictType: string): boolean {
  return dictType in _customAdapters;
}
