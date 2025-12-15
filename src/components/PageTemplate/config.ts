/**
 * @file PageTemplate 全局配置模块
 * @description 提供 PageTemplate 组件的全局配置管理功能
 * @module PageTemplate/config
 */

import type {
  PageTemplateConfig,
  PageTemplateDependencies,
  PageTemplateDictOptions,
  PageTemplateUIOptions,
  FormItemSizeType,
  InternalConfig,
  DictAdapterConfig,
} from "@/types";
import { registerCustomAdapters } from "@/shared/utils/dictAdapters";
import VXETable from "vxe-table";

// 重导出类型（保持向后兼容）
export type {
  PageTemplateConfig,
  PageTemplateDependencies,
  PageTemplateDictOptions,
  PageTemplateUIOptions,
  FormItemSizeType,
};

// ============================================================
// 默认配置
// ============================================================

/**
 * 创建默认配置
 * @description 返回一个新的默认配置对象
 * @returns 默认配置对象
 */
const createDefaultConfig = (): InternalConfig => ({
  dict: {
    preload: true,
    cacheTime: 24 * 60 * 60 * 1000,
    timeout: 5000,
    retryCount: 2,
    commonTypes: [],
  },
  dependencies: {},
  ui: {
    formItemSize: "default",
  },
});

// ============================================================
// 配置状态
// ============================================================

/**
 * 内部配置状态
 * @description 存储当前的全局配置，模块级单例
 */
let internalConfig: InternalConfig = createDefaultConfig();

// ============================================================
// 工具函数
// ============================================================

/**
 * 深度合并配置对象
 */
const mergeConfig = (
  target: Record<string, any>,
  source?: Record<string, any>
) => {
  if (!source) return;

  Object.entries(source).forEach(([key, value]) => {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (!target[key] || typeof target[key] !== "object") {
        target[key] = {};
      }
      mergeConfig(target[key], value as Record<string, any>);
    } else if (value !== undefined) {
      target[key] = value;
    }
  });
};

// ============================================================
// 导出函数
// ============================================================

/**
 * 提供/合并 PageTemplate 配置
 */
export function providePageTemplateConfig(config: PageTemplateConfig = {}) {
  mergeConfig(internalConfig.dict, config.dict);
  mergeConfig(internalConfig.dependencies, config.dependencies);
  mergeConfig(internalConfig.ui, config.ui);

  if (config.VXETableConfig) {
    VXETable.setConfig(config.VXETableConfig);
  }

  if (config.dependencies?.customAdapters) {
    registerCustomAdapters(
      config.dependencies.customAdapters as Record<string, DictAdapterConfig>
    );
  }

  return internalConfig;
}

/**
 * 获取当前 PageTemplate 配置
 */
export function usePageTemplateConfig(): InternalConfig {
  return internalConfig;
}

/**
 * 重置 PageTemplate 配置
 */
export function resetPageTemplateConfig(config?: PageTemplateConfig) {
  internalConfig = createDefaultConfig();

  if (config) {
    providePageTemplateConfig(config);
  }

  return internalConfig;
}
