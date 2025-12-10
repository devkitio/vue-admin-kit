/**
 * @file 字典相关类型定义
 * @description 定义字典系统使用的所有类型
 *
 * 包含：
 * - 字典数据选项类型
 * - 字典加载配置类型
 * - 字典存储状态类型
 * - 字典适配器类型
 * - 类型守卫函数
 */

// ============================================================
// 基础类型
// ============================================================

/**
 * Element Plus Tag 类型
 * @description 用于字典项在表格中以 Tag 形式展示时的样式
 */
export type ElTagType =
  | ""
  | "default"
  | "success"
  | "info"
  | "warning"
  | "danger"
  | "primary";

/**
 * 字典数据选项
 * @description 单个字典项的数据结构
 *
 * @example
 * ```typescript
 * const option: DictDataOption = {
 *   label: '正常',
 *   value: '1',
 *   elTagType: 'success'
 * };
 * ```
 */
export interface DictDataOption {
  /** 显示标签 */
  label: string;
  /** 实际值 */
  value: string | number;
  /** Element Plus Tag 类型（用于表格展示） */
  elTagType?: ElTagType;
  /** 自定义 Tag CSS 类名 */
  elTagClass?: string;
  /** 字典编码（原始数据） */
  dictCode?: string | number;
  /** 字典标签（原始数据） */
  dictLabel?: string;
  /** 字典值（原始数据） */
  dictValue?: string | number;
}

// ============================================================
// 加载相关类型
// ============================================================

/**
 * 字典加载选项
 * @description 控制字典加载行为的配置
 */
export interface DictLoadOptions {
  /** 请求超时时间（毫秒） */
  timeout?: number;
  /** 失败重试次数 */
  retryCount?: number;
  /** 是否静默模式（不显示错误提示） */
  silent?: boolean;
  /** 透传上下文（如 pageData） */
  context?: any;
}

/**
 * 字典加载结果
 * @description 字典加载完成后的返回数据
 */
export interface DictLoadResult {
  /** 是否加载成功 */
  success: boolean;
  /** 字典数据数组 */
  data: DictDataOption[];
  /** 错误信息（加载失败时） */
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
 * @description 字典管理器的内部状态结构
 */
export interface DictStoreState {
  /** 字典数据 Map */
  dict: Map<string, DictDataOption[]>;
  /** 加载状态 Map */
  loadingStates: Map<string, boolean>;
  /** 错误信息 Map */
  errors: Map<string, string | null>;
}

/**
 * 字典存储统计信息
 * @description 用于调试和监控的统计数据
 */
export interface DictStoreStats {
  /** 已缓存的字典总数 */
  totalDicts: number;
  /** 正在加载的字典数 */
  loadingCount: number;
  /** 加载出错的字典数 */
  errorCount: number;
  /** 已缓存的字典类型列表 */
  dictKeys: string[];
  /** 正在加载的字典类型列表 */
  loadingKeys: string[];
  /** 加载出错的字典类型列表 */
  errorKeys: string[];
}

// ============================================================
// 配置相关类型
// ============================================================

/**
 * 字典配置
 * @description 字典系统的完整配置
 */
export interface DictConfig {
  /** 缓存配置 */
  cache: {
    /** 默认缓存时间（毫秒） */
    defaultTTL: number;
    /** 最大缓存数量 */
    maxSize: number;
    /** 清理间隔（毫秒） */
    cleanupInterval: number;
  };
  /** 请求配置 */
  request: {
    /** 请求超时时间（毫秒） */
    timeout: number;
    /** 失败重试次数 */
    retryCount: number;
    /** 最大并发请求数 */
    maxConcurrent: number;
  };
}

// ============================================================
// 适配器相关类型
// ============================================================

/**
 * 字典适配器配置
 * @description 用于处理非标准字典数据源的适配器配置
 *
 * @example
 * ```typescript
 * const adapter: DictAdapterConfig = {
 *   api: () => getUserList(),
 *   params: { status: '1' },
 *   transform: (data) => data.map(item => ({
 *     label: item.name,
 *     value: String(item.id)
 *   }))
 * };
 * ```
 */
export interface DictAdapterConfig {
  /** API 调用函数 */
  api: (...args: any[]) => Promise<any>;
  /** API 调用参数 */
  params: Record<string, any>;
  /** 数据转换函数，将 API 返回数据转换为 DictDataOption 数组 */
  transform: (data: any[]) => DictDataOption[];
}

/**
 * 字典适配器映射
 * @description 字典类型到适配器配置的映射
 */
export type DictApiMap = Record<string, DictAdapterConfig>;

/**
 * 字典类型常量
 * @description 定义字典类型常量的接口
 */
export interface DictTypeConstants {
  [key: string]: string;
}

// ============================================================
// 类型别名导出
// ============================================================

/**
 * 类型别名导出（用于兼容性）
 */
export type {
  DictDataOption as IDictDataOption,
  DictLoadOptions as IDictLoadOptions,
  DictLoadResult as IDictLoadResult,
  DictConfig as IDictConfig,
};

// ============================================================
// 类型守卫函数
// ============================================================

/**
 * 检查对象是否为 DictDataOption 类型
 *
 * @param obj - 要检查的对象
 * @returns 是否为 DictDataOption 类型
 *
 * @example
 * ```typescript
 * if (isDictDataOption(data)) {
 *   console.log(data.label, data.value);
 * }
 * ```
 */
export function isDictDataOption(obj: any): obj is DictDataOption {
  return obj && typeof obj === "object" && "label" in obj && "value" in obj;
}

/**
 * 检查对象是否为 DictLoadResult 类型
 *
 * @param obj - 要检查的对象
 * @returns 是否为 DictLoadResult 类型
 *
 * @example
 * ```typescript
 * if (isDictLoadResult(result)) {
 *   if (result.success) {
 *     console.log('加载成功', result.data);
 *   }
 * }
 * ```
 */
export function isDictLoadResult(obj: any): obj is DictLoadResult {
  return obj && typeof obj === "object" && "success" in obj && "data" in obj;
}
