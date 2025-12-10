/*
 * @Date: 2025-11-07 09:29:39
 * @LastEditTime: 2025-12-10 13:41:36
 * @FilePath: /ruoyi/PageTemplate/src/shared/utils/dictAdapters.ts
 * @Description:
 */
/*
 * 字典自定义适配器与转换工具
 *
 * 适配器通过 setupPageTemplate 配置注入，组件内部通过 getCustomAdapter 获取
 */

import type { DictDataOption } from "../types/dict";

// 适配器配置类型
export interface DictAdapterConfig {
  api: (...args: any[]) => Promise<any>;
  params?: (context?: any) => Record<string, any>;
  transform: (data: any) => DictDataOption[];
}

// 内部存储，由 setupPageTemplate 注入
let _customAdapters: Record<string, DictAdapterConfig> = {};

/**
 * 注册自定义适配器（由 setupPageTemplate 内部调用）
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
