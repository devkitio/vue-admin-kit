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
 *
 * @description 返回一个新的默认配置对象，包含字典、依赖和 UI 的默认设置
 *
 * @returns 默认配置对象
 *
 * @internal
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
    tableCardPadding: 8, // el-card 的 border 和间距默认值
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
 *
 * @description 设置或合并 PageTemplate 的全局配置。
 * 多次调用会深度合并配置，后调用的配置会覆盖先前的同名配置
 *
 * @param config - PageTemplate 配置对象
 * @returns 合并后的内部配置对象
 *
 * @example
 * ```typescript
 * // 在 main.ts 中初始化配置
 * providePageTemplateConfig({
 *   dict: {
 *     cacheTime: 4 * 60 * 60 * 1000, // 4小时缓存
 *     commonTypes: ['sys_status', 'sys_user_sex']
 *   },
 *   dependencies: {
 *     dictLoader: async (dictType) => {
 *       const res = await getDictData(dictType);
 *       return { success: true, data: res.data };
 *     },
 *     permissionChecker: (perms) => hasPermission(perms)
 *   },
 *   ui: {
 *     formItemSize: 'default'
 *   }
 * });
 * ```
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
 *
 * @description 获取当前的 PageTemplate 全局配置，用于在组件或 Hook 中读取配置
 *
 * @returns 当前的内部配置对象
 *
 * @example
 * ```typescript
 * // 在组件或 Hook 中使用
 * const config = usePageTemplateConfig();
 *
 * // 获取字典加载器
 * const dictLoader = config.dependencies.dictLoader;
 *
 * // 获取表单项尺寸
 * const size = config.ui.formItemSize;
 * ```
 */
export function usePageTemplateConfig(): InternalConfig {
  return internalConfig;
}

/**
 * 重置 PageTemplate 配置
 *
 * @description 重置配置为默认值，可选传入新配置进行初始化。
 * 主要用于测试场景或需要完全重置配置的情况
 *
 * @param config - 可选的新配置，重置后会应用此配置
 * @returns 重置后的内部配置对象
 *
 * @example
 * ```typescript
 * // 在测试中重置配置
 * beforeEach(() => {
 *   resetPageTemplateConfig();
 * });
 *
 * // 重置并应用新配置
 * resetPageTemplateConfig({
 *   ui: { formItemSize: 'small' }
 * });
 * ```
 */
export function resetPageTemplateConfig(config?: PageTemplateConfig) {
  internalConfig = createDefaultConfig();

  if (config) {
    providePageTemplateConfig(config);
  }

  return internalConfig;
}
