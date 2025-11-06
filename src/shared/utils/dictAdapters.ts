/*
 * 字典自定义适配器与转换工具
 *
 * 这是一个空的适配器配置文件，用于组件库编译。
 * 实际使用时，应用项目需要提供自己的 dictAdapters 实现。
 */

import type { DictDataOption } from "../types/dict";

// 适配器配置类型
export interface DictAdapterConfig {
  api: (...args: any[]) => Promise<any>;
  params?: (context?: any) => Record<string, any>;
  transform: (data: any) => DictDataOption[];
}

// 自定义适配器映射（空实现）
// 使用组件库的项目应该在自己的代码中提供这个配置
export const CUSTOM_ADAPTERS: Record<string, DictAdapterConfig> = {};

// 导出字典类型常量（空实现）
export const CUSTOM_DICT_TYPES = {} as const;
