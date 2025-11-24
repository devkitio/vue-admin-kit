/*
 * 简化版字典 Store
 * 用于替代原项目的 Pinia dictStore
 */
import { ref } from "vue";
import type {
  DictDataOption,
  DictLoadOptions,
  DictLoadResult,
} from "../types/dict";
import { usePageTemplateConfig } from "@/PageTemplate/config";

// 字典配置
const DICT_CONFIG = {
  cache: {
    defaultTTL: 4 * 60 * 60 * 1000, // 4小时
    maxSize: 150,
  },
  request: {
    timeout: 8000,
    retryCount: 2,
    maxConcurrent: 20,
  },
};

// 字典缓存项
interface DictCacheItem {
  data: DictDataOption[];
  timestamp: number;
  ttl: number;
}

// 全局字典存储（使用模块级变量实现单例）
const dict = ref<Map<string, DictCacheItem>>(new Map());
const loadingStates = ref<Map<string, boolean>>(new Map());
const errors = ref<Map<string, string | null>>(new Map());
const pendingRequests = ref<Map<string, Promise<DictLoadResult>>>(new Map());
const warnedDictLoaders = new Set<string>();

/**
 * 字典 Store Hook
 * 用于替代 Pinia 的 dict store
 */
export function useDictStore() {
  /**
   * 获取字典数据
   */
  const getDict = (key: string): DictDataOption[] | null => {
    if (!key) return null;

    const cached = dict.value.get(key);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp > cached.ttl) {
      dict.value.delete(key);
      return null;
    }

    return cached.data;
  };

  /**
   * 设置字典数据
   */
  const getCacheTTL = () => {
    const config = usePageTemplateConfig();
    return config.dict.cacheTime ?? DICT_CONFIG.cache.defaultTTL;
  };

  const setDict = (
    key: string,
    data: DictDataOption[],
    ttl?: number
  ): boolean => {
    if (!key) return false;

    try {
      dict.value.set(key, {
        data,
        timestamp: Date.now(),
        ttl: ttl || getCacheTTL(),
      });
      errors.value.set(key, null);
      return true;
    } catch (e) {
      console.error("设置字典数据失败:", e);
      return false;
    }
  };

  /**
   * 检查字典是否已缓存
   */
  const isDictCached = (key: string): boolean => {
    if (!key) return false;
    const data = getDict(key);
    return data !== null && data.length > 0;
  };

  /**
   * 检查是否正在加载
   */
  const isLoading = (key: string): boolean => {
    return loadingStates.value.get(key) || false;
  };

  /**
   * 设置加载状态
   */
  const setLoading = (key: string, loading: boolean): void => {
    if (key) {
      loadingStates.value.set(key, loading);
    }
  };

  /**
   * 获取错误信息
   */
  const getError = (key: string): string | null => {
    return errors.value.get(key) || null;
  };

  /**
   * 设置错误信息
   */
  const setError = (key: string, error: string | null): void => {
    if (key) {
      errors.value.set(key, error);
    }
  };

  /**
   * 执行带重试的字典加载（模拟API调用）
   * 注意：实际使用时需要注入真实的 API
   */
  const performDictLoad = async (
    dictType: string,
    options: DictLoadOptions
  ): Promise<DictLoadResult> => {
    const startTime = Date.now();
    const pageTemplateConfig = usePageTemplateConfig();
    const customLoader = pageTemplateConfig.dependencies.dictLoader;

    if (typeof customLoader === "function") {
      try {
        const result = await customLoader(dictType, {
          timeout: pageTemplateConfig.dict.timeout ?? options.timeout,
          retryCount: pageTemplateConfig.dict.retryCount ?? options.retryCount,
          ...options,
        });
        return result;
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

    // 模拟加载 - 实际使用时应该调用真实API
    if (!warnedDictLoaders.has(dictType)) {
      console.warn(`字典加载器：${dictType} - 需要注入实际的字典API实现`);
      warnedDictLoaders.add(dictType);
    }

    return {
      success: true,
      data: [],
      fromCache: false,
      loadTime: Date.now() - startTime,
    };
  };

  /**
   * 加载单个字典
   */
  const loadDict = async (
    key: string,
    options: DictLoadOptions = {}
  ): Promise<boolean> => {
    if (!key) return false;

    // 检查缓存
    const cached = getDict(key);
    if (cached && cached.length > 0) {
      return true;
    }

    // 检查是否已有进行中的请求
    const existingRequest = pendingRequests.value.get(key);
    if (existingRequest) {
      const result = await existingRequest;
      return result.success;
    }

    try {
      setLoading(key, true);
      setError(key, null);

      // 创建新请求
      const requestPromise = performDictLoad(key, options);
      pendingRequests.value.set(key, requestPromise);

      const result = await requestPromise;

      if (result.success) {
        setDict(key, result.data);
        return true;
      } else {
        setError(key, result.error || "字典加载失败");
        return false;
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "字典加载异常";
      setError(key, errorMessage);
      return false;
    } finally {
      setLoading(key, false);
      pendingRequests.value.delete(key);
    }
  };

  /**
   * 加载多个字典
   */
  const loadDicts = async (
    keys: string[],
    options: DictLoadOptions = {}
  ): Promise<Map<string, boolean>> => {
    if (!keys || keys.length === 0) {
      return new Map();
    }

    // 并发加载所有字典
    const loadTasks = keys.map(async (key) => {
      const success = await loadDict(key, options);
      return [key, success] as [string, boolean];
    });

    const results = await Promise.allSettled(loadTasks);
    const resultMap = new Map<string, boolean>();

    results.forEach((result, index) => {
      const key = keys[index];
      if (result.status === "fulfilled") {
        resultMap.set(result.value[0], result.value[1]);
      } else {
        resultMap.set(key, false);
        setError(key, result.reason?.message || "加载失败");
      }
    });

    return resultMap;
  };

  /**
   * 删除字典
   */
  const removeDict = (key: string): boolean => {
    if (!key) return false;

    try {
      const removed = dict.value.delete(key);
      loadingStates.value.delete(key);
      errors.value.delete(key);
      return removed;
    } catch (e) {
      console.error("删除字典失败:", e);
      return false;
    }
  };

  /**
   * 清除所有字典
   */
  const cleanDict = (): void => {
    dict.value.clear();
    loadingStates.value.clear();
    errors.value.clear();
    pendingRequests.value.clear();
  };

  /**
   * 获取字典并自动加载
   */
  const getDictWithLoad = async (
    key: string,
    options: DictLoadOptions = {}
  ): Promise<DictDataOption[]> => {
    if (!key) return [];

    // 返回缓存数据如果可用
    const cached = getDict(key);
    if (cached && cached.length > 0) {
      return cached;
    }

    // 如果不在缓存中则加载
    const success = await loadDict(key, options);
    if (success) {
      return getDict(key) || [];
    }

    return [];
  };

  /**
   * 清理过期缓存
   */
  const cleanExpiredCache = (): void => {
    const now = Date.now();
    for (const [key, item] of dict.value.entries()) {
      if (now - item.timestamp > item.ttl) {
        dict.value.delete(key);
      }
    }
  };

  /**
   * 获取存储统计
   */
  const getStats = () => {
    return {
      totalDicts: dict.value.size,
      loadingCount: Array.from(loadingStates.value.values()).filter(
        (loading) => loading
      ).length,
      errorCount: Array.from(errors.value.values()).filter(
        (error) => error !== null
      ).length,
      dictKeys: Array.from(dict.value.keys()),
      loadingKeys: Array.from(loadingStates.value.entries())
        .filter(([_, loading]) => loading)
        .map(([key, _]) => key),
      errorKeys: Array.from(errors.value.entries())
        .filter(([_, error]) => error !== null)
        .map(([key, _]) => key),
    };
  };

  return {
    // 状态
    dict,
    loadingStates,
    errors,

    // 方法
    getDict,
    setDict,
    loadDict,
    loadDicts,
    removeDict,
    cleanDict,
    getDictWithLoad,
    isDictCached,
    cleanExpiredCache,
    setLoading,
    setError,
    isLoading,
    getError,
    getStats,
  };
}
