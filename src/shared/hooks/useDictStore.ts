/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-10 18:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/useDictStore.ts
 * @Description: 字典 Store Hook - 基于 DictManager 的轻量封装
 */
import { computed } from "vue";
import { getDictManager } from "../utils/DictManager";
import type { DictDataOption, DictLoadOptions } from "../types/dict";

/**
 * 字典 Store Hook
 *
 * @description 提供与 Pinia dictStore 兼容的接口，内部委托给 DictManager 单例。
 * 这是一个轻量封装，避免重复实现缓存和加载逻辑
 *
 * @returns 返回字典操作方法集合
 *
 * @example
 * ```ts
 * const dictStore = useDictStore();
 *
 * // 获取字典数据
 * const statusDict = dictStore.getDict('sys_normal_disable');
 *
 * // 加载字典
 * await dictStore.loadDict('sys_user_sex');
 *
 * // 批量加载
 * await dictStore.loadDicts(['sys_normal_disable', 'sys_user_sex']);
 * ```
 */
export function useDictStore() {
  const manager = getDictManager();

  /**
   * 获取字典数据
   */
  const getDict = (key: string): DictDataOption[] | null => {
    return manager.get(key);
  };

  /**
   * 设置字典数据
   */
  const setDict = (
    key: string,
    data: DictDataOption[],
    ttl?: number
  ): boolean => {
    return manager.set(key, data, ttl);
  };

  /**
   * 检查字典是否已缓存
   */
  const isDictCached = (key: string): boolean => {
    return manager.has(key);
  };

  /**
   * 检查是否正在加载
   */
  const isLoading = (key: string): boolean => {
    return manager.isLoading(key);
  };

  /**
   * 获取错误信息
   */
  const getError = (key: string): string | null => {
    return manager.getError(key);
  };

  /**
   * 加载单个字典
   */
  const loadDict = async (
    key: string,
    options: DictLoadOptions = {}
  ): Promise<boolean> => {
    if (!key) return false;
    const data = await manager.load(key, options);
    return data.length > 0;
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

    const loaded = await manager.loadBatch(keys, options);
    const resultMap = new Map<string, boolean>();

    keys.forEach((key) => {
      const data = loaded.get(key);
      resultMap.set(key, data !== undefined && data.length > 0);
    });

    return resultMap;
  };

  /**
   * 删除字典
   */
  const removeDict = (key: string): boolean => {
    return manager.remove(key);
  };

  /**
   * 清除所有字典
   */
  const cleanDict = (): void => {
    manager.clear();
  };

  /**
   * 获取字典并自动加载
   */
  const getDictWithLoad = async (
    key: string,
    options: DictLoadOptions = {}
  ): Promise<DictDataOption[]> => {
    if (!key) return [];
    return manager.load(key, options);
  };

  /**
   * 清理过期缓存
   */
  const cleanExpiredCache = (): void => {
    manager.cleanExpired();
  };

  /**
   * 获取存储统计
   */
  const getStats = () => {
    return manager.getStats();
  };

  return {
    // 状态（响应式）
    dict: manager.dictData,
    loadingStates: manager.loadingState,
    errors: manager.errorState,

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
    isLoading,
    getError,
    getStats,
  };
}
