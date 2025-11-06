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

// 字典配置
const DICT_CONFIG = {
  cache: {
    defaultTTL: 4 * 60 * 60 * 1000, // 4小时
    maxSize: 150,
  },
};

// 字典缓存项
interface DictCacheItem {
  data: DictDataOption[];
  timestamp: number;
  ttl: number;
}

// 全局字典存储
const dict = ref<Map<string, DictCacheItem>>(new Map());
const loadingStates = ref<Map<string, boolean>>(new Map());
const errors = ref<Map<string, string | null>>(new Map());
const pendingRequests = ref<Map<string, Promise<DictLoadResult>>>(new Map());

/**
 * 简化版字典 Store Hook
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
  const setDict = (
    key: string,
    data: DictDataOption[],
    ttl: number = DICT_CONFIG.cache.defaultTTL
  ): void => {
    if (!key) return;

    dict.value.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  };

  /**
   * 清除字典缓存
   */
  const clearDict = (key?: string): void => {
    if (key) {
      dict.value.delete(key);
    } else {
      dict.value.clear();
    }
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
    loadingStates.value.set(key, loading);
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
    errors.value.set(key, error);
  };

  /**
   * 获取待处理的请求
   */
  const getPendingRequest = (
    key: string
  ): Promise<DictLoadResult> | undefined => {
    return pendingRequests.value.get(key);
  };

  /**
   * 设置待处理的请求
   */
  const setPendingRequest = (
    key: string,
    request: Promise<DictLoadResult>
  ): void => {
    pendingRequests.value.set(key, request);
  };

  /**
   * 清除待处理的请求
   */
  const clearPendingRequest = (key: string): void => {
    pendingRequests.value.delete(key);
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

  return {
    // 状态
    dict,
    loadingStates,
    errors,
    pendingRequests,

    // 方法
    getDict,
    setDict,
    clearDict,
    isLoading,
    setLoading,
    getError,
    setError,
    getPendingRequest,
    setPendingRequest,
    clearPendingRequest,
    cleanExpiredCache,
  };
}
