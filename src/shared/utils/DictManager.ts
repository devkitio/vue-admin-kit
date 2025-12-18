/**
 * @file 统一字典管理器
 * @description 单例模式，提供字典加载、缓存、查询的统一入口
 * @module shared/utils/DictManager
 */
import { ref, readonly, type Ref, type DeepReadonly } from "vue";
import type {
  DictDataOption,
  DictLoadOptions,
  DictLoadResult,
  DictStoreStats,
} from "@/types";
import { usePageTemplateConfig } from "@/components/PageTemplate/config";

/**
 * 字典缓存项
 */
interface DictCacheItem {
  data: DictDataOption[];
  timestamp: number;
  ttl: number;
}

/**
 * 字典管理器配置
 */
interface DictManagerConfig {
  /** 默认缓存时间（毫秒） */
  defaultTTL: number;
  /** 最大缓存数量 */
  maxSize: number;
  /** 请求超时时间（毫秒） */
  timeout: number;
  /** 重试次数 */
  retryCount: number;
  /** 最大并发请求数 */
  maxConcurrent: number;
}

const DEFAULT_CONFIG: DictManagerConfig = {
  defaultTTL: 4 * 60 * 60 * 1000, // 4小时
  maxSize: 150,
  timeout: 8000,
  retryCount: 2,
  maxConcurrent: 20,
};

/**
 * 字典管理器 - 单例
 * 提供字典的统一管理，包括加载、缓存、查询等功能
 */
class DictManager {
  private static instance: DictManager | null = null;

  // 内部状态
  private cache = new Map<string, DictCacheItem>();
  private loadingStates = new Map<string, boolean>();
  private errors = new Map<string, string | null>();
  private pendingRequests = new Map<string, Promise<DictLoadResult>>();
  private warnedTypes = new Set<string>();

  // 响应式状态（供外部订阅）
  private _dictData = ref<Map<string, DictDataOption[]>>(new Map());
  private _loading = ref<Map<string, boolean>>(new Map());
  private _errors = ref<Map<string, string | null>>(new Map());

  private config: DictManagerConfig;

  private constructor(config?: Partial<DictManagerConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * 获取单例实例
   */
  static getInstance(config?: Partial<DictManagerConfig>): DictManager {
    if (!DictManager.instance) {
      DictManager.instance = new DictManager(config);
    }
    return DictManager.instance;
  }

  /**
   * 重置实例（主要用于测试）
   */
  static resetInstance(): void {
    if (DictManager.instance) {
      DictManager.instance.clear();
      DictManager.instance = null;
    }
  }

  // ==================== 配置相关 ====================

  /**
   * 获取配置（合并全局配置）
   */
  private getConfig(): DictManagerConfig {
    try {
      const pageConfig = usePageTemplateConfig();
      return {
        defaultTTL: pageConfig.dict.cacheTime ?? this.config.defaultTTL,
        timeout: pageConfig.dict.timeout ?? this.config.timeout,
        retryCount: pageConfig.dict.retryCount ?? this.config.retryCount,
        maxSize: this.config.maxSize,
        maxConcurrent: this.config.maxConcurrent,
      };
    } catch {
      return this.config;
    }
  }

  /**
   * 合并加载选项
   */
  private mergeOptions(options: DictLoadOptions = {}): DictLoadOptions {
    const config = this.getConfig();
    return {
      timeout: options.timeout ?? config.timeout,
      retryCount: options.retryCount ?? config.retryCount,
      silent: options.silent ?? false,
      context: options.context,
    };
  }

  // ==================== 缓存操作 ====================

  /**
   * 获取字典数据（从缓存）
   */
  get(dictType: string): DictDataOption[] | null {
    if (!dictType) return null;

    const cached = this.cache.get(dictType);
    if (!cached) return null;

    // 检查缓存是否过期
    const now = Date.now();
    if (now - cached.timestamp > cached.ttl) {
      // 过期则清除缓存
      this.cache.delete(dictType);
      this._dictData.value.delete(dictType);
      return null;
    }

    return cached.data;
  }

  /**
   * 设置字典数据到缓存
   */
  set(dictType: string, data: DictDataOption[], ttl?: number): boolean {
    if (!dictType) return false;

    const config = this.getConfig();

    // 缓存容量检查
    if (this.cache.size >= config.maxSize) {
      this.cleanExpired(); // 先清理过期项
      if (this.cache.size >= config.maxSize) {
        // 仍超出则删除最早的
        const firstKey = this.cache.keys().next().value;
        if (firstKey) {
          this.cache.delete(firstKey);
          this._dictData.value.delete(firstKey);
        }
      }
    }

    // 构建缓存项
    const cacheItem: DictCacheItem = {
      data,
      timestamp: Date.now(),
      ttl: ttl ?? config.defaultTTL,
    };

    // 写入缓存并清除错误状态
    this.cache.set(dictType, cacheItem);
    this._dictData.value.set(dictType, data);
    this.errors.delete(dictType);
    this._errors.value.delete(dictType);

    return true;
  }

  /**
   * 检查字典是否已缓存
   */
  has(dictType: string): boolean {
    const data = this.get(dictType);
    return data !== null && data.length > 0;
  }

  /**
   * 删除指定字典缓存
   */
  remove(dictType: string): boolean {
    if (!dictType) return false;

    const removed = this.cache.delete(dictType);
    this._dictData.value.delete(dictType);
    this.loadingStates.delete(dictType);
    this._loading.value.delete(dictType);
    this.errors.delete(dictType);
    this._errors.value.delete(dictType);

    return removed;
  }

  /**
   * 清除所有缓存
   */
  clear(): void {
    this.cache.clear();
    this.loadingStates.clear();
    this.errors.clear();
    this.pendingRequests.clear();
    this._dictData.value.clear();
    this._loading.value.clear();
    this._errors.value.clear();
  }

  /**
   * 清理过期缓存
   */
  cleanExpired(): number {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > item.ttl) {
        this.cache.delete(key);
        this._dictData.value.delete(key);
        cleaned++;
      }
    }

    return cleaned;
  }

  // ==================== 加载操作 ====================

  /**
   * 加载单个字典
   */
  async load(
    dictType: string,
    options: DictLoadOptions = {}
  ): Promise<DictDataOption[]> {
    if (!dictType) return [];

    // 1. 优先返回缓存
    const cached = this.get(dictType);
    if (cached && cached.length > 0) {
      return cached;
    }

    // 2. 请求去重：复用进行中的请求
    const pending = this.pendingRequests.get(dictType);
    if (pending) {
      const result = await pending;
      return result.success ? result.data : [];
    }

    const mergedOptions = this.mergeOptions(options);

    try {
      // 3. 设置加载状态
      this.setLoading(dictType, true);
      this.setError(dictType, null);

      // 4. 发起请求并缓存 Promise
      const requestPromise = this.performLoad(dictType, mergedOptions);
      this.pendingRequests.set(dictType, requestPromise);

      const result = await requestPromise;

      // 5. 处理结果
      if (result.success && result.data.length > 0) {
        this.set(dictType, result.data);
        return result.data;
      } else {
        if (!mergedOptions.silent && result.error) {
          this.setError(dictType, result.error);
        }
        return [];
      }
    } catch (error) {
      // 6. 异常处理
      const errorMsg = error instanceof Error ? error.message : "加载失败";
      if (!mergedOptions.silent) {
        this.setError(dictType, errorMsg);
      }
      return [];
    } finally {
      // 7. 清理状态
      this.setLoading(dictType, false);
      this.pendingRequests.delete(dictType);
    }
  }

  /**
   * 批量加载字典
   */
  async loadBatch(
    dictTypes: string[],
    options: DictLoadOptions = {}
  ): Promise<Map<string, DictDataOption[]>> {
    const result = new Map<string, DictDataOption[]>();
    if (!dictTypes || dictTypes.length === 0) {
      return result;
    }

    // 1. 分离已缓存和未缓存的字典
    const uncached: string[] = [];
    dictTypes.forEach((dictType) => {
      const cached = this.get(dictType);
      if (cached && cached.length > 0) {
        result.set(dictType, cached); // 直接使用缓存
      } else {
        uncached.push(dictType); // 需要加载
      }
    });

    // 2. 并发加载未缓存的字典
    if (uncached.length > 0) {
      const loadPromises = uncached.map(async (dictType) => {
        const data = await this.load(dictType, options);
        result.set(dictType, data);
      });
      await Promise.allSettled(loadPromises);
    }

    return result;
  }

  /**
   * 预加载字典（静默模式）
   */
  async preload(dictTypes: string[]): Promise<void> {
    if (!dictTypes || dictTypes.length === 0) return;

    await this.loadBatch(dictTypes, { silent: true });
  }

  /**
   * 执行实际的加载请求
   */
  private async performLoad(
    dictType: string,
    options: DictLoadOptions
  ): Promise<DictLoadResult> {
    const startTime = Date.now();

    try {
      const pageConfig = usePageTemplateConfig();
      const customLoader = pageConfig.dependencies.dictLoader;

      if (typeof customLoader === "function") {
        const result = await customLoader(dictType, options);
        return result;
      }

      // 未配置加载器时的警告
      if (!this.warnedTypes.has(dictType)) {
        console.warn(
          `[DictManager] 字典 "${dictType}" 未配置加载器，请通过 setupPageTemplate 注入 dictLoader`
        );
        this.warnedTypes.add(dictType);
      }

      return {
        success: true,
        data: [],
        fromCache: false,
        loadTime: Date.now() - startTime,
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error ?? "未知错误");
      return {
        success: false,
        data: [],
        error: message,
        fromCache: false,
        loadTime: Date.now() - startTime,
      };
    }
  }

  // ==================== 状态管理 ====================

  private setLoading(dictType: string, loading: boolean): void {
    this.loadingStates.set(dictType, loading);
    this._loading.value.set(dictType, loading);
  }

  private setError(dictType: string, error: string | null): void {
    this.errors.set(dictType, error);
    this._errors.value.set(dictType, error);
  }

  /**
   * 检查是否正在加载
   */
  isLoading(dictType: string): boolean {
    return this.loadingStates.get(dictType) ?? false;
  }

  /**
   * 获取错误信息
   */
  getError(dictType: string): string | null {
    return this.errors.get(dictType) ?? null;
  }

  // ==================== 字典值转换 ====================

  /**
   * 获取字典标签
   */
  getLabel(dictType: string, value: string | number): string {
    if (!dictType || value === undefined || value === null) {
      return String(value ?? "");
    }

    const data = this.get(dictType);
    if (!data || data.length === 0) {
      return String(value);
    }

    const item = data.find((d) => String(d.value) === String(value));
    return item?.label ?? String(value);
  }

  /**
   * 获取多个字典值的标签
   */
  getLabels(
    dictType: string,
    values: string | string[] | number[],
    separator = ","
  ): string {
    if (!dictType || !values) return "";

    const valueArray = Array.isArray(values)
      ? values.map(String)
      : String(values)
          .split(",")
          .map((v) => v.trim())
          .filter(Boolean);

    if (valueArray.length === 0) return "";

    return valueArray.map((v) => this.getLabel(dictType, v)).join(separator);
  }

  /**
   * 根据标签获取值
   */
  getValue(dictType: string, label: string): string | number | null {
    if (!dictType || !label) return null;

    const data = this.get(dictType);
    if (!data || data.length === 0) return null;

    const item = data.find((d) => d.label === label);
    return item?.value ?? null;
  }

  /**
   * 获取字典项的 Tag 类型
   */
  getTagType(dictType: string, value: string | number): string {
    if (!dictType || value === undefined || value === null) return "";

    const data = this.get(dictType);
    if (!data || data.length === 0) return "";

    const item = data.find((d) => String(d.value) === String(value));
    return item?.elTagType ?? "";
  }

  // ==================== 响应式接口 ====================

  /**
   * 获取响应式字典数据
   */
  get dictData(): DeepReadonly<Ref<Map<string, DictDataOption[]>>> {
    return readonly(this._dictData);
  }

  /**
   * 获取响应式加载状态
   */
  get loadingState(): DeepReadonly<Ref<Map<string, boolean>>> {
    return readonly(this._loading);
  }

  /**
   * 获取响应式错误状态
   */
  get errorState(): DeepReadonly<Ref<Map<string, string | null>>> {
    return readonly(this._errors);
  }

  // ==================== 统计信息 ====================

  /**
   * 获取统计信息
   */
  getStats(): DictStoreStats {
    return {
      totalDicts: this.cache.size,
      loadingCount: Array.from(this.loadingStates.values()).filter(Boolean)
        .length,
      errorCount: Array.from(this.errors.values()).filter((e) => e !== null)
        .length,
      dictKeys: Array.from(this.cache.keys()),
      loadingKeys: Array.from(this.loadingStates.entries())
        .filter(([, loading]) => loading)
        .map(([key]) => key),
      errorKeys: Array.from(this.errors.entries())
        .filter(([, error]) => error !== null)
        .map(([key]) => key),
    };
  }
}

// ==================== 导出便捷函数 ====================

/**
 * 获取字典管理器实例
 *
 * @description 获取 DictManager 单例实例，首次调用时会创建实例
 *
 * @param config - 可选的配置参数，仅在首次创建时生效
 * @returns DictManager 单例实例
 *
 * @example
 * ```typescript
 * // 获取实例
 * const manager = getDictManager();
 *
 * // 加载字典
 * const data = await manager.load('sys_status');
 *
 * // 获取标签
 * const label = manager.getLabel('sys_status', '1');
 * ```
 */
export const getDictManager = (
  config?: Partial<DictManagerConfig>
): DictManager => {
  return DictManager.getInstance(config);
};

/**
 * 重置字典管理器（用于测试）
 *
 * @description 重置 DictManager 单例，清除所有缓存数据。
 * 主要用于单元测试中重置状态
 *
 * @example
 * ```typescript
 * // 在测试的 beforeEach 中使用
 * beforeEach(() => {
 *   resetDictManager();
 * });
 * ```
 */
export const resetDictManager = (): void => {
  DictManager.resetInstance();
};

export { DictManager };
export type { DictManagerConfig };
