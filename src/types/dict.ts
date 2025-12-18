/**
 * @file 字典相关类型定义
 * @description 定义字典系统使用的所有类型
 * @module types/dict
 */

import type { DictDataOption, ElTagType } from "./base";

// 重导出基础类型
export type { ElTagType, DictDataOption };

// ============================================================
// 加载相关类型
// ============================================================

/**
 * 字典加载选项
 * @description 字典加载时的配置参数
 */
export interface DictLoadOptions {
  timeout?: number; // 请求超时时间（毫秒）
  retryCount?: number; // 失败重试次数
  silent?: boolean; // 是否静默模式
  context?: any; // 透传上下文
}

/**
 * 字典加载结果
 * @description 字典加载完成后的返回结构
 */
export interface DictLoadResult {
  success: boolean; // 是否加载成功
  data: DictDataOption[]; // 字典数据数组
  error?: string; // 错误信息
  fromCache: boolean; // 是否来自缓存
  loadTime: number; // 加载耗时（毫秒）
}

// ============================================================
// 存储相关类型
// ============================================================

/**
 * 字典存储状态
 * @description 字典 Store 的内部状态结构
 */
export interface DictStoreState {
  dict: Map<string, DictDataOption[]>; // 字典数据映射
  loadingStates: Map<string, boolean>; // 加载状态映射
  errors: Map<string, string | null>; // 错误信息映射
}

/**
 * 字典存储统计信息
 * @description 字典 Store 的统计数据
 */
export interface DictStoreStats {
  totalDicts: number; // 字典总数
  loadingCount: number; // 正在加载的数量
  errorCount: number; // 错误数量
  dictKeys: string[]; // 所有字典键名
  loadingKeys: string[]; // 正在加载的键名
  errorKeys: string[]; // 有错误的键名
}

// ============================================================
// 配置相关类型
// ============================================================

/**
 * 字典配置
 * @description 字典系统的全局配置
 */
export interface DictConfig {
  cache: {
    defaultTTL: number; // 默认缓存时间
    maxSize: number; // 最大缓存数量
    cleanupInterval: number; // 清理间隔
  };
  request: {
    timeout: number; // 请求超时时间
    retryCount: number; // 重试次数
    maxConcurrent: number; // 最大并发数
  };
}

// ============================================================
// 适配器相关类型
// ============================================================

/**
 * 字典适配器配置
 * @description 自定义字典数据源的适配器配置，用于将任意 API 转换为字典格式
 *
 * @example
 * ```ts
 * // 在 setupPageTemplate 中配置
 * setupPageTemplate({
 *   dependencies: {
 *     customAdapters: {
 *       // 用户列表适配器
 *       user_list: {
 *         api: () => getUserList(),
 *         params: () => ({ status: '1' }),
 *         transform: (res) => res.data.map(user => ({
 *           label: user.name,
 *           value: String(user.id)
 *         }))
 *       },
 *       // 带参数的适配器
 *       department_users: {
 *         api: (params) => getDeptUsers(params),
 *         params: (context) => ({ deptId: context?.deptId }),
 *         transform: (res) => res.data.map(u => ({
 *           label: u.nickname,
 *           value: u.userId
 *         }))
 *       }
 *     }
 *   }
 * })
 *
 * // 在组件中使用
 * { type: 'select', prop: 'userId', label: '用户', dictType: 'user_list' }
 * ```
 */
export interface DictAdapterConfig {
  api: (...args: any[]) => Promise<any>; // API 调用函数，返回原始数据
  params?: Record<string, any> | ((context?: any) => Record<string, any>); // API 调用参数，可以是静态对象或返回对象的函数（支持动态参数）
  transform: (data: any[]) => DictDataOption[]; // 数据转换函数，将 API 返回的数据转换为 DictDataOption 数组
}

/**
 * 字典适配器映射
 * @description 字典类型到适配器的映射
 */
export type DictApiMap = Record<string, DictAdapterConfig>;

/**
 * 字典类型常量
 * @description 字典类型的常量定义
 */
export interface DictTypeConstants {
  [key: string]: string; // 字典类型键值对
}

// ============================================================
// 类型守卫函数
// ============================================================

/**
 * 判断是否为字典数据选项
 * @param obj - 待检查的对象
 * @returns 是否为 DictDataOption 类型
 */
export function isDictDataOption(obj: any): obj is DictDataOption {
  return obj && typeof obj === "object" && "label" in obj && "value" in obj;
}

/**
 * 判断是否为字典加载结果
 * @param obj - 待检查的对象
 * @returns 是否为 DictLoadResult 类型
 */
export function isDictLoadResult(obj: any): obj is DictLoadResult {
  return obj && typeof obj === "object" && "success" in obj && "data" in obj;
}
