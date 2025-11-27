/*
 * @Date: 2025-11-11 11:20:00
 * @Description: PageTemplate 全局配置及依赖注入
 */
import type { OssApi } from "@/shared/types/api";
import type { DictLoadOptions, DictLoadResult } from "@/shared/types/dict";

export interface PageTemplateDependencies {
  oss?: OssApi;
  permissionChecker?: (value?: string[]) => boolean;
  dictLoader?: (
    dictType: string,
    options: DictLoadOptions
  ) => Promise<DictLoadResult>;
  /** 自定义表格高度计算函数 */
  tableHeightResolver?: () => Promise<number> | number;
  /** 自定义表格宽度计算函数 */
  tableWidthResolver?: (options?: {
    waitForVisible?: boolean;
  }) => Promise<number> | number;
}

export interface PageTemplateDictOptions extends DictLoadOptions {
  /** 是否自动预加载常用字典 */
  preload?: boolean;
  /** 需要预加载的字典类型列表 */
  commonTypes?: string[];
  /** 字典缓存时间（毫秒） */
  cacheTime?: number;
}

export interface PageTemplateConfig {
  dict?: PageTemplateDictOptions;
  dependencies?: PageTemplateDependencies;
}

interface InternalConfig {
  dict: PageTemplateDictOptions;
  dependencies: PageTemplateDependencies;
}

const createDefaultConfig = (): InternalConfig => ({
  dict: {
    preload: true,
    cacheTime: 24 * 60 * 60 * 1000,
    timeout: 5000,
    retryCount: 2,
    commonTypes: [],
  },
  dependencies: {},
});

let internalConfig: InternalConfig = createDefaultConfig();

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

export function providePageTemplateConfig(config: PageTemplateConfig = {}) {
  mergeConfig(internalConfig.dict, config.dict);
  mergeConfig(internalConfig.dependencies, config.dependencies);
  return internalConfig;
}

export function usePageTemplateConfig(): InternalConfig {
  return internalConfig;
}

export function resetPageTemplateConfig(config?: PageTemplateConfig) {
  internalConfig = createDefaultConfig();
  if (config) {
    providePageTemplateConfig(config);
  }
  return internalConfig;
}
