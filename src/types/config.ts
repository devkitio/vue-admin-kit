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
import VXETableConfig from "vxe-table";

/**
 * 表单项尺寸类型
 * @description 表单项尺寸枚举别名
 */
export type FormItemSizeType = SizeType;

// ============================================================
// 依赖注入配置
// ============================================================

/**
 * PageTemplate 依赖注入配置
 * @description 组件库运行时依赖的外部服务配置
 */
export interface PageTemplateDependencies {
  oss?: OssApi; // OSS 文件操作 API
  permissionChecker?: (value?: string[]) => boolean; // 权限检查函数
  dictLoader?: (
    // 字典加载函数
    dictType: string,
    options: DictLoadOptions
  ) => Promise<DictLoadResult>;
  tableHeightResolver?: () => Promise<number> | number; // 表格高度计算函数
  tableWidthResolver?: (options?: {
    // 表格宽度计算函数
    waitForVisible?: boolean;
  }) => Promise<number> | number;
  customAdapters?: Record<string, DictAdapterConfig>; // 自定义字典适配器映射
}

// ============================================================
// 字典配置选项
// ============================================================

/**
 * 字典配置选项
 * @description 字典系统的配置选项
 */
export interface PageTemplateDictOptions extends DictLoadOptions {
  preload?: boolean; // 是否自动预加载常用字典
  commonTypes?: string[]; // 需要预加载的字典类型列表
  cacheTime?: number; // 字典缓存时间（毫秒）
}

// ============================================================
// UI 配置选项
// ============================================================

/**
 * UI 配置选项
 * @description 组件 UI 相关的配置
 */
export interface PageTemplateUIOptions {
  formItemSize?: FormItemSizeType | (() => FormItemSizeType); // 表单项尺寸
}

// ============================================================
// 主配置接口
// ============================================================

/**
 * PageTemplate 配置接口
 * @description 组件库初始化配置
 */
export interface PageTemplateConfig {
  dict?: PageTemplateDictOptions; // 字典配置
  dependencies?: PageTemplateDependencies; // 依赖注入配置
  ui?: PageTemplateUIOptions; // UI 配置
  VXETableConfig?: VXETableConfig.VxeGlobalConfig;
}

/**
 * 内部配置接口
 * @description 组件库内部使用的完整配置结构
 */
export interface InternalConfig {
  dict: PageTemplateDictOptions; // 字典配置
  dependencies: PageTemplateDependencies; // 依赖注入配置
  ui: {
    formItemSize: FormItemSizeType | (() => FormItemSizeType); // 表单项尺寸
  };
}
