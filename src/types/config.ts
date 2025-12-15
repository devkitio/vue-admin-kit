/**
 * @file PageTemplate 全局配置类型定义
 * @description 定义 PageTemplate 组件的全局配置类型
 * @module types/config
 */

import type { SizeType } from "./base";
import type { OssApi } from "./api";
import type {
  DictLoadOptions,
  DictLoadResult,
  DictAdapterConfig,
} from "./dict";

/** 表单项尺寸类型 */
export type FormItemSizeType = SizeType;

// ============================================================
// 依赖注入配置
// ============================================================

/** PageTemplate 依赖注入配置 */
export interface PageTemplateDependencies {
  /** OSS 文件操作 API */
  oss?: OssApi;
  /** 权限检查函数 */
  permissionChecker?: (value?: string[]) => boolean;
  /** 字典加载函数 */
  dictLoader?: (
    dictType: string,
    options: DictLoadOptions
  ) => Promise<DictLoadResult>;
  /** 表格高度计算函数 */
  tableHeightResolver?: () => Promise<number> | number;
  /** 表格宽度计算函数 */
  tableWidthResolver?: (options?: {
    waitForVisible?: boolean;
  }) => Promise<number> | number;
  /** 自定义字典适配器映射 */
  customAdapters?: Record<string, DictAdapterConfig>;
}

// ============================================================
// 字典配置选项
// ============================================================

/** 字典配置选项 */
export interface PageTemplateDictOptions extends DictLoadOptions {
  /** 是否自动预加载常用字典 */
  preload?: boolean;
  /** 需要预加载的字典类型列表 */
  commonTypes?: string[];
  /** 字典缓存时间（毫秒） */
  cacheTime?: number;
}

// ============================================================
// UI 配置选项
// ============================================================

/** UI 配置选项 */
export interface PageTemplateUIOptions {
  /** 表单项尺寸 */
  formItemSize?: FormItemSizeType | (() => FormItemSizeType);
}

// ============================================================
// 主配置接口
// ============================================================

/** PageTemplate 配置接口 */
export interface PageTemplateConfig {
  dict?: PageTemplateDictOptions;
  dependencies?: PageTemplateDependencies;
  ui?: PageTemplateUIOptions;
}

/** 内部配置接口 */
export interface InternalConfig {
  dict: PageTemplateDictOptions;
  dependencies: PageTemplateDependencies;
  ui: {
    formItemSize: FormItemSizeType | (() => FormItemSizeType);
  };
}
