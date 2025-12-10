/*
 * @Date: 2025-12-10 16:18:40
 * @LastEditTime: 2025-12-10 17:01:38
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/config.ts
 * @Description:
 */
/**
 * @file PageTemplate 全局配置模块
 * @description 提供 PageTemplate 组件的全局配置管理功能
 *
 * 本模块负责：
 * 1. 定义配置接口类型
 * 2. 管理全局配置状态
 * 3. 提供配置的读取、设置、重置功能
 * 4. 注册自定义字典适配器
 *
 * @example
 * // 设置配置
 * providePageTemplateConfig({
 *   dependencies: {
 *     dictLoader: myDictLoader,
 *     oss: { uploadOSS, deleteOSS }
 *   }
 * });
 *
 * // 读取配置
 * const config = usePageTemplateConfig();
 */

import type { OssApi } from "@/shared/types/api";
import type { DictLoadOptions, DictLoadResult } from "@/shared/types/dict";
import {
  type DictAdapterConfig,
  registerCustomAdapters,
} from "@/shared/utils/dictAdapters";

// ============================================================
// 类型定义
// ============================================================

/**
 * PageTemplate 依赖注入配置
 * @description 定义 PageTemplate 运行所需的外部依赖
 */
export interface PageTemplateDependencies {
  /**
   * OSS 文件操作 API
   * @description 用于 Upload/UploadCard 组件的文件上传和删除
   */
  oss?: OssApi;

  /**
   * 权限检查函数
   * @description 用于检查用户是否具有指定权限
   * @param value - 权限标识数组
   * @returns 是否具有权限
   */
  permissionChecker?: (value?: string[]) => boolean;

  /**
   * 字典加载函数
   * @description 用于从后端加载字典数据
   * @param dictType - 字典类型标识
   * @param options - 加载选项
   * @returns 字典加载结果
   */
  dictLoader?: (
    dictType: string,
    options: DictLoadOptions
  ) => Promise<DictLoadResult>;

  /**
   * 表格高度计算函数
   * @description 用于动态计算表格的高度
   * @returns 表格高度（像素）
   */
  tableHeightResolver?: () => Promise<number> | number;

  /**
   * 表格宽度计算函数
   * @description 用于动态计算表格的宽度
   * @param options - 计算选项
   * @param options.waitForVisible - 是否等待元素可见后再计算
   * @returns 表格宽度（像素）
   */
  tableWidthResolver?: (options?: {
    waitForVisible?: boolean;
  }) => Promise<number> | number;

  /**
   * 自定义字典适配器映射
   * @description 用于处理非标准字典数据源
   * @example
   * {
   *   'user_list': {
   *     api: () => getUserList(),
   *     transform: (res) => res.data.map(item => ({ label: item.name, value: item.id }))
   *   }
   * }
   */
  customAdapters?: Record<string, DictAdapterConfig>;
}

/**
 * 字典配置选项
 * @description 扩展自 DictLoadOptions，添加预加载相关配置
 */
export interface PageTemplateDictOptions extends DictLoadOptions {
  /**
   * 是否自动预加载常用字典
   * @default true
   */
  preload?: boolean;

  /**
   * 需要预加载的字典类型列表
   * @description 在应用启动时自动加载这些字典
   * @example ['sys_status', 'sys_yes_no', 'sys_user_sex']
   */
  commonTypes?: string[];

  /**
   * 字典缓存时间（毫秒）
   * @default 86400000 (24小时)
   */
  cacheTime?: number;
}

/**
 * 表单项尺寸类型
 * @description Element Plus 组件尺寸
 */
export type FormItemSizeType = "small" | "default" | "large";

/**
 * UI 配置选项
 * @description 控制组件的 UI 表现
 */
export interface PageTemplateUIOptions {
  /**
   * 表单项尺寸
   * @description 支持静态值或 getter 函数（用于响应式场景）
   * @default 'default'
   * @example
   * // 静态值
   * formItemSize: 'small'
   *
   * // 响应式（根据屏幕尺寸动态调整）
   * formItemSize: () => screenStore.isLarge ? 'large' : 'default'
   */
  formItemSize?: FormItemSizeType | (() => FormItemSizeType);
}

/**
 * PageTemplate 配置接口
 * @description 用户传入的配置对象类型
 */
export interface PageTemplateConfig {
  /** 字典相关配置 */
  dict?: PageTemplateDictOptions;
  /** 依赖注入配置 */
  dependencies?: PageTemplateDependencies;
  /** UI 配置 */
  ui?: PageTemplateUIOptions;
}

/**
 * 内部配置接口
 * @description 合并默认值后的完整配置类型（内部使用）
 */
interface InternalConfig {
  /** 字典配置（已合并默认值） */
  dict: PageTemplateDictOptions;
  /** 依赖配置 */
  dependencies: PageTemplateDependencies;
  /** UI 配置（已合并默认值） */
  ui: {
    formItemSize: FormItemSizeType | (() => FormItemSizeType);
  };
}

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
    /** 默认开启预加载 */
    preload: true,
    /** 默认缓存 24 小时 */
    cacheTime: 24 * 60 * 60 * 1000,
    /** 默认超时 5 秒 */
    timeout: 5000,
    /** 默认重试 2 次 */
    retryCount: 2,
    /** 默认不预加载任何字典 */
    commonTypes: [],
  },
  dependencies: {},
  ui: {
    /** 默认表单项尺寸 */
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
 * @description 将源对象的属性递归合并到目标对象
 *
 * @param target - 目标对象（会被修改）
 * @param source - 源对象
 *
 * @remarks
 * - 对象类型会递归合并
 * - 数组类型会直接覆盖（不合并）
 * - undefined 值会被忽略
 */
const mergeConfig = (
  target: Record<string, any>,
  source?: Record<string, any>
) => {
  if (!source) return;

  Object.entries(source).forEach(([key, value]) => {
    // 如果是对象类型（非数组），递归合并
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (!target[key] || typeof target[key] !== "object") {
        target[key] = {};
      }
      mergeConfig(target[key], value as Record<string, any>);
    }
    // 其他类型直接覆盖（忽略 undefined）
    else if (value !== undefined) {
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
 * @description 将用户配置合并到全局配置中
 * 此函数会修改全局配置状态，后续调用 usePageTemplateConfig 会获取到合并后的配置
 *
 * @param config - 用户配置对象
 * @returns 合并后的完整配置对象
 *
 * @example
 * ```typescript
 * providePageTemplateConfig({
 *   dependencies: {
 *     dictLoader: async (dictType) => {
 *       const res = await getDicts(dictType);
 *       return { success: true, data: res.data };
 *     },
 *     oss: {
 *       uploadOSS: async (file) => uploadFile(file),
 *       deleteOSS: async (ossId) => deleteFile(ossId)
 *     }
 *   },
 *   dict: {
 *     preload: true,
 *     commonTypes: ['sys_status', 'sys_yes_no']
 *   },
 *   ui: {
 *     formItemSize: 'default'
 *   }
 * });
 * ```
 */
export function providePageTemplateConfig(config: PageTemplateConfig = {}) {
  // 合并字典配置
  mergeConfig(internalConfig.dict, config.dict);
  // 合并依赖配置
  mergeConfig(internalConfig.dependencies, config.dependencies);
  // 合并 UI 配置
  mergeConfig(internalConfig.ui, config.ui);

  // 如果提供了自定义字典适配器，注册到全局
  if (config.dependencies?.customAdapters) {
    registerCustomAdapters(config.dependencies.customAdapters);
  }

  return internalConfig;
}

/**
 * 获取当前 PageTemplate 配置
 *
 * @description 返回当前的全局配置对象（只读使用）
 *
 * @returns 当前的完整配置对象
 *
 * @example
 * ```typescript
 * const config = usePageTemplateConfig();
 * const { dictLoader } = config.dependencies;
 * const { formItemSize } = config.ui;
 * ```
 */
export function usePageTemplateConfig(): InternalConfig {
  return internalConfig;
}

/**
 * 重置 PageTemplate 配置
 *
 * @description 将全局配置重置为默认值，可选地应用新配置
 *
 * @param config - 可选的新配置，重置后会应用此配置
 * @returns 重置后的配置对象
 *
 * @example
 * ```typescript
 * // 完全重置为默认值
 * resetPageTemplateConfig();
 *
 * // 重置并应用新配置
 * resetPageTemplateConfig({
 *   ui: { formItemSize: 'small' }
 * });
 * ```
 */
export function resetPageTemplateConfig(config?: PageTemplateConfig) {
  // 重置为默认配置
  internalConfig = createDefaultConfig();

  // 如果提供了新配置，应用它
  if (config) {
    providePageTemplateConfig(config);
  }

  return internalConfig;
}
