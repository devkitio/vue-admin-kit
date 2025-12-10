/**
 * @file 字典自定义适配器
 * @description 提供自定义字典数据源的适配器管理功能
 *
 * 适配器用于处理非标准字典数据源，例如：
 * - 用户列表作为字典
 * - 部门列表作为字典
 * - 其他业务数据作为字典
 *
 * 适配器通过 setupPageTemplate 配置注入，组件内部通过 getCustomAdapter 获取
 *
 * @example
 * // 1. 定义适配器
 * const CUSTOM_ADAPTERS = {
 *   'user_list': {
 *     api: () => getUserList(),
 *     params: () => ({ status: '1' }),
 *     transform: (data) => data.map(item => ({
 *       label: item.name,
 *       value: String(item.id)
 *     }))
 *   }
 * };
 *
 * // 2. 注册适配器
 * setupPageTemplate({
 *   dependencies: {
 *     customAdapters: CUSTOM_ADAPTERS
 *   }
 * });
 *
 * // 3. 在组件中使用
 * <Select dictType="user_list" />
 */

import type { DictDataOption } from "../types/dict";

// ============================================================
// 类型定义
// ============================================================

/**
 * 字典适配器配置
 * @description 定义如何从自定义数据源获取字典数据
 */
export interface DictAdapterConfig {
  /**
   * API 调用函数
   * @description 用于获取原始数据的异步函数
   *
   * @example
   * api: () => getUserList()
   * api: (params) => searchUsers(params)
   */
  api: (...args: any[]) => Promise<any>;

  /**
   * 参数生成函数（可选）
   * @description 生成 API 调用参数，可以访问上下文
   *
   * @param context - 上下文对象（如 pageData）
   * @returns API 调用参数
   *
   * @example
   * params: () => ({ status: '1' })
   * params: (ctx) => ({ deptId: ctx.deptId })
   */
  params?: (context?: any) => Record<string, any>;

  /**
   * 数据转换函数
   * @description 将 API 返回的原始数据转换为 DictDataOption 数组
   *
   * @param data - API 返回的原始数据
   * @returns 转换后的字典选项数组
   *
   * @example
   * transform: (data) => data.map(item => ({
   *   label: item.name,
   *   value: String(item.id)
   * }))
   */
  transform: (data: any) => DictDataOption[];
}

// ============================================================
// 内部状态
// ============================================================

/**
 * 自定义适配器存储
 * @description 由 setupPageTemplate 注入，存储所有已注册的适配器
 */
let _customAdapters: Record<string, DictAdapterConfig> = {};

// ============================================================
// 导出函数
// ============================================================

/**
 * 注册自定义适配器
 *
 * @description 由 setupPageTemplate 内部调用，将适配器注册到全局存储
 * 一般不需要直接调用此函数
 *
 * @param adapters - 适配器配置映射
 *
 * @internal
 */
export function registerCustomAdapters(
  adapters: Record<string, DictAdapterConfig>
) {
  _customAdapters = { ...adapters };
}

/**
 * 获取指定类型的自定义适配器
 *
 * @description 根据字典类型获取对应的适配器配置
 * 如果不存在则返回 undefined
 *
 * @param dictType - 字典类型标识
 * @returns 适配器配置，不存在返回 undefined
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
 * @description 返回所有已注册的适配器配置
 * 主要用于调试和内部使用
 *
 * @returns 所有适配器配置的映射对象
 *
 * @example
 * ```typescript
 * const allAdapters = getAllCustomAdapters();
 * console.log('已注册的适配器:', Object.keys(allAdapters));
 * ```
 */
export function getAllCustomAdapters(): Record<string, DictAdapterConfig> {
  return _customAdapters;
}

/**
 * 检查是否存在指定类型的自定义适配器
 *
 * @description 判断某个字典类型是否有对应的自定义适配器
 * 用于在加载字典时决定使用标准加载器还是自定义适配器
 *
 * @param dictType - 字典类型标识
 * @returns 是否存在适配器
 *
 * @example
 * ```typescript
 * if (hasCustomAdapter('user_list')) {
 *   // 使用自定义适配器加载
 * } else {
 *   // 使用标准字典加载器
 * }
 * ```
 */
export function hasCustomAdapter(dictType: string): boolean {
  return dictType in _customAdapters;
}
