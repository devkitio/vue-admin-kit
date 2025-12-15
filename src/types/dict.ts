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
 */
export interface DictLoadOptions {
  /** 请求超时时间（毫秒） */
  timeout?: number;
  /** 失败重试次数 */
  retryCount?: number;
  /** 是否静默模式 */
  silent?: boolean;
  /** 透传上下文 */
  context?: any;
}

/**
 * 字典加载结果
 */
export interface DictLoadResult {
  /** 是否加载成功 */
  success: boolean;
  /** 字典数据数组 */
  data: DictDataOption[];
  /** 错误信息 */
  error?: string;
  /** 是否来自缓存 */
  fromCache: boolean;
  /** 加载耗时（毫秒） */
  loadTime: number;
}

// ============================================================
// 存储相关类型
// ============================================================

/**
 * 字典存储状态
 */
export interface DictStoreState {
  dict: Map<string, DictDataOption[]>;
  loadingStates: Map<string, boolean>;
  errors: Map<string, string | null>;
}

/**
 * 字典存储统计信息
 */
export interface DictStoreStats {
  totalDicts: number;
  loadingCount: number;
  errorCount: number;
  dictKeys: string[];
  loadingKeys: string[];
  errorKeys: string[];
}

// ============================================================
// 配置相关类型
// ============================================================

/**
 * 字典配置
 */
export interface DictConfig {
  cache: {
    defaultTTL: number;
    maxSize: number;
    cleanupInterval: number;
  };
  request: {
    timeout: number;
    retryCount: number;
    maxConcurrent: number;
  };
}

// ============================================================
// 适配器相关类型
// ============================================================

/**
 * 字典适配器配置
 */
export interface DictAdapterConfig {
  /** API 调用函数 */
  api: (...args: any[]) => Promise<any>;
  /** API 调用参数 */
  params?: Record<string, any> | ((context?: any) => Record<string, any>);
  /** 数据转换函数 */
  transform: (data: any[]) => DictDataOption[];
}

/**
 * 字典适配器映射
 */
export type DictApiMap = Record<string, DictAdapterConfig>;

/**
 * 字典类型常量
 */
export interface DictTypeConstants {
  [key: string]: string;
}

// ============================================================
// 类型守卫函数
// ============================================================

export function isDictDataOption(obj: any): obj is DictDataOption {
  return obj && typeof obj === "object" && "label" in obj && "value" in obj;
}

export function isDictLoadResult(obj: any): obj is DictLoadResult {
  return obj && typeof obj === "object" && "success" in obj && "data" in obj;
}
