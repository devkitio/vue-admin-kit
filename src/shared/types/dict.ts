// 字典相关类型定义

// Element Plus Tag 类型
export type ElTagType =
  | ""
  | "default"
  | "success"
  | "info"
  | "warning"
  | "danger"
  | "primary";

// 基础字典数据选项
export interface DictDataOption {
  label: string;
  value: string | number;
  elTagType?: ElTagType;
  elTagClass?: string;
  dictCode?: string | number;
  dictLabel?: string;
  dictValue?: string | number;
}

// 字典加载选项
export interface DictLoadOptions {
  timeout?: number;
  retryCount?: number;
  silent?: boolean;
  context?: any; // 透传上下文 pageData
}

// 字典加载结果
export interface DictLoadResult {
  success: boolean;
  data: DictDataOption[];
  error?: string;
  fromCache: boolean;
  loadTime: number;
}

// 字典存储状态
export interface DictStoreState {
  dict: Map<string, DictDataOption[]>;
  loadingStates: Map<string, boolean>;
  errors: Map<string, string | null>;
}

// 字典存储统计
export interface DictStoreStats {
  totalDicts: number;
  loadingCount: number;
  errorCount: number;
  dictKeys: string[];
  loadingKeys: string[];
  errorKeys: string[];
}

// 字典配置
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

// 字典适配器配置
export interface DictAdapterConfig {
  api: (...args: any[]) => Promise<any>;
  params: Record<string, any>;
  transform: (data: any[]) => DictDataOption[];
}

// 字典适配器映射
export type DictApiMap = Record<string, DictAdapterConfig>;

// 字典类型常量
export interface DictTypeConstants {
  [key: string]: string;
}

// 导出所有类型以便重新导出
export type {
  DictDataOption as IDictDataOption,
  DictLoadOptions as IDictLoadOptions,
  DictLoadResult as IDictLoadResult,
  DictConfig as IDictConfig,
};

// 类型守卫函数
export function isDictDataOption(obj: any): obj is DictDataOption {
  return obj && typeof obj === "object" && "label" in obj && "value" in obj;
}

export function isDictLoadResult(obj: any): obj is DictLoadResult {
  return obj && typeof obj === "object" && "success" in obj && "data" in obj;
}
