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
 * 表格高度计算函数类型
 * @description 接收搜索表单高度和其他高度偏移量，返回表格应有的高度
 * @param formHeight - 搜索表单的高度（像素）
 * @param otherHeight - 其他高度偏移量（像素），由 useTableHeight 的 otherHeight 选项传入
 * @returns 表格高度（像素）
 *
 * @example
 * ```ts
 * // 简单示例：视口高度减去固定元素高度和其他偏移量
 * const calculateHeight = (formHeight: number, otherHeight: number) => {
 *   return window.innerHeight - formHeight - otherHeight - 200;
 * };
 *
 * // 复杂示例：考虑多种布局元素
 * const calculateHeight = (formHeight: number, otherHeight: number) => {
 *   const navbarHeight = 50;
 *   const tagsHeight = layout.tagsView.value ? 34 : 0;
 *   const padding = 16;
 *   const cardHeaderHeight = 62;
 *   const paginationHeight = 56;
 *
 *   return window.innerHeight
 *     - navbarHeight
 *     - tagsHeight
 *     - padding
 *     - formHeight
 *     - cardHeaderHeight
 *     - paginationHeight
 *     - otherHeight;
 * };
 * ```
 */
export type CalculateHeightFn = (
  formHeight: number,
  otherHeight: number
) => number;

/**
 * PageTemplate 依赖注入配置
 * @description 组件库运行时依赖的外部服务配置，在 setupPageTemplate 中传入
 *
 * @example
 * ```ts
 * import { setupPageTemplate } from 'vue-admin-kit'
 *
 * setupPageTemplate({
 *   dependencies: {
 *     oss: {
 *       uploadOSS: async (file) => {
 *         const res = await uploadApi(file)
 *         return { url: res.url, fileName: res.name, ossId: res.id }
 *       },
 *       deleteOSS: async (ossId) => {
 *         return await deleteApi(ossId)
 *       }
 *     },
 *     dictLoader: async (dictType) => {
 *       const res = await getDicts(dictType)
 *       return {
 *         success: true,
 *         data: res.data.map(item => ({
 *           label: item.dictLabel,
 *           value: item.dictValue,
 *           elTagType: item.listClass
 *         }))
 *       }
 *     },
 *     customAdapters: {
 *       user_list: {
 *         api: () => getUserList(),
 *         transform: (res) => res.data.map(u => ({ label: u.name, value: u.id }))
 *       }
 *     }
 *   }
 * })
 * ```
 */
export interface PageTemplateDependencies {
  oss?: OssApi; // OSS 文件操作 API，Upload 组件需要此配置才能正常上传/删除文件
  permissionChecker?: (value?: string[]) => boolean; // 权限检查函数，用于检查用户是否拥有指定权限
  dictLoader?: (
    dictType: string,
    options: DictLoadOptions
  ) => Promise<DictLoadResult>; // 字典加载函数，从后端加载字典数据
  calculateHeight?: CalculateHeightFn; // 表格高度计算函数，根据搜索表单高度计算表格高度
  calculateWidth?: (options?: {
    waitForVisible?: boolean;
  }) => Promise<number> | number; // 表格宽度计算函数，计算表格宽度，用于响应式布局
  customAdapters?: Record<string, DictAdapterConfig>; // 自定义字典适配器映射，将自定义数据源转换为字典格式
}

// ============================================================
// 字典配置选项
// ============================================================

/**
 * 字典配置选项
 * @description 字典系统的配置选项
 *
 * @example
 * ```ts
 * const dictOptions: PageTemplateDictOptions = {
 *   preload: true,
 *   commonTypes: ['sys_status', 'sys_yes_no'],
 *   cacheTime: 300000
 * }
 * ```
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
 *
 * @example
 * ```ts
 * const uiOptions: PageTemplateUIOptions = {
 *   formItemSize: 'default',
 *   tableCardPadding: 8
 * }
 *
 * // 响应式尺寸
 * const uiOptions: PageTemplateUIOptions = {
 *   formItemSize: () => screenStore.isLarge ? 'large' : 'default'
 * }
 * ```
 */
export interface PageTemplateUIOptions {
  formItemSize?: FormItemSizeType | (() => FormItemSizeType); // 表单项尺寸，支持静态值或响应式函数
  /**
   * 表格区域 el-card 的 padding 高度（像素）
   * 当 tableCard: true 时，会从表格高度中减去此值
   * 默认值：8（el-card 的 border 和间距）
   */
  tableCardPadding?: number;
}

// ============================================================
// 主配置接口
// ============================================================

/**
 * PageTemplate 配置接口
 * @description 组件库初始化配置，通过 setupPageTemplate 函数传入
 *
 * @example
 * ```ts
 * import { setupPageTemplate } from 'vue-admin-kit'
 *
 * setupPageTemplate({
 *   ui: {
 *     formItemSize: 'default'
 *   },
 *   dependencies: {
 *     dictLoader: async (dictType) => { ... },
 *     oss: { uploadOSS, deleteOSS },
 *     customAdapters: { ... }
 *   },
 *   dict: {
 *     preload: true,
 *     commonTypes: ['sys_status', 'sys_yes_no']
 *   }
 * })
 * ```
 */
export interface PageTemplateConfig {
  dict?: PageTemplateDictOptions; // 字典系统配置
  dependencies?: PageTemplateDependencies; // 依赖注入配置（OSS、字典加载器等）
  ui?: PageTemplateUIOptions; // UI 配置（表单尺寸等）
  VXETableConfig?: VXETableConfig.VxeGlobalConfig; // VXE-Table 全局配置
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
    tableCardPadding: number; // 表格区域 el-card 的 padding 高度
  };
}
