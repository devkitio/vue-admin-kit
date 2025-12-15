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
 */
export function registerCustomAdapters(
  adapters: Record<string, DictAdapterConfig>
) {
  _customAdapters = { ...adapters };
}

/**
 * 获取指定类型的自定义适配器
 */
export function getCustomAdapter(
  dictType: string
): DictAdapterConfig | undefined {
  return _customAdapters[dictType];
}

/**
 * 获取所有自定义适配器
 */
export function getAllCustomAdapters(): Record<string, DictAdapterConfig> {
  return _customAdapters;
}

/**
 * 检查是否存在指定类型的自定义适配器
 */
export function hasCustomAdapter(dictType: string): boolean {
  return dictType in _customAdapters;
}
