/*
 * @Date: 2025-12-10 08:36:06
 * @LastEditTime: 2025-12-10 16:38:11
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/utils/configOptions/formConfigOption.ts
 * @Description:
 */
/**
 * @file 表单配置选项工具
 * @description 提供表单配置的注册、获取、管理功能
 *
 * 本模块采用"注册-使用"模式：
 * 1. 项目启动时通过 registerFormConfigs 注册通用表单配置
 * 2. 页面中通过 getFormConfig 按名称获取配置
 *
 * 这种模式的优点：
 * - 表单配置集中管理，便于维护
 * - 避免重复定义相同的表单项配置
 * - 支持覆盖和扩展
 *
 * @example
 * // 1. 在项目初始化时注册表单配置
 * registerFormConfigs([
 *   formCol('客户名称', { prop: 'customerName', type: 'input', required: true }),
 *   formCol('状态', { prop: 'status', type: 'select', dictType: 'sys_status' })
 * ]);
 *
 * // 2. 在页面中使用
 * const formConfig = getFormConfig(['客户名称', '状态']);
 */

import type { FormConfigItem } from "../../types/index";

// ============================================================
// 辅助函数
// ============================================================

/**
 * 创建表单配置的辅助函数
 *
 * @description 将 key 作为 label，简化表单配置的编写
 * 使用泛型保留原始配置的类型信息
 *
 * @template T - 表单配置类型（不含 label）
 * @param key - 配置键名，同时作为 label
 * @param config - 表单配置对象（不需要包含 label）
 * @returns 元组 [key, config]，用于 registerFormConfigs
 *
 * @example
 * ```typescript
 * // 基础用法
 * formCol('客户名称', { prop: 'customerName', type: 'input', span: 12 })
 *
 * // 带验证规则
 * formCol('手机号', {
 *   prop: 'phone',
 *   type: 'input',
 *   span: 12,
 *   rules: [{ pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }]
 * })
 *
 * // 使用字典
 * formCol('状态', { prop: 'status', type: 'select', dictType: 'sys_status' })
 * ```
 */
export const formCol = <T extends Omit<FormConfigItem, "label">>(
  key: string,
  config: T
): [string, T & { label: string }] => [
  key,
  { ...config, label: key } as T & { label: string },
];

// ============================================================
// 配置存储
// ============================================================

/**
 * 表单配置存储 Map
 * @description 存储所有已注册的表单配置，key 为配置名称，value 为配置对象
 * 初始为空，由项目在启动时自行注册
 */
export const baseFormConfigs = new Map<string, FormConfigItem>();

/**
 * 表单配置键类型
 * @description 支持两种格式：
 * - string: 直接使用注册的配置
 * - [string, override]: 使用注册的配置并覆盖部分属性
 */
type FormKeyItem = string | [string, Partial<FormConfigItem>];

// ============================================================
// 获取配置
// ============================================================

/**
 * 根据预注册的表单配置键获取表单配置（数组形式）
 *
 * @param keys - 表单配置键数组
 * @returns 表单配置数组
 */
export function getFormConfig(keys: FormKeyItem[]): FormConfigItem[];

/**
 * 根据预注册的表单配置键获取单个表单配置
 *
 * @param key - 表单配置键名
 * @param override - 可选的覆盖配置
 * @returns 表单配置对象，未找到返回 null
 */
export function getFormConfig(
  key: string,
  override?: Partial<FormConfigItem>
): FormConfigItem | null;

/**
 * 根据预注册的表单配置键获取表单配置
 *
 * @description 支持两种调用方式：
 * 1. 传入数组，批量获取多个表单配置
 * 2. 传入字符串，获取单个表单配置
 *
 * @param params - 配置键或配置键数组
 * @param globalOverride - 全局覆盖配置（仅单个获取时有效）
 * @returns 表单配置或表单配置数组
 *
 * @example
 * ```typescript
 * // 批量获取
 * const formConfig = getFormConfig([
 *   '客户名称',
 *   '手机号',
 *   ['价格', { required: true }],  // 覆盖为必填
 *   '备注'
 * ]);
 *
 * // 单个获取
 * const nameConfig = getFormConfig('客户名称');
 *
 * // 单个获取并覆盖
 * const customName = getFormConfig('客户名称', { span: 24 });
 * ```
 */
export function getFormConfig(
  params: string | FormKeyItem[],
  globalOverride: Partial<FormConfigItem> = {}
): FormConfigItem | FormConfigItem[] | null {
  // 数组形式：批量获取
  if (Array.isArray(params)) {
    const configs: FormConfigItem[] = [];

    for (const item of params) {
      let key: string;
      let specificOverride: Partial<FormConfigItem> = {};

      // 解析配置项格式
      if (Array.isArray(item)) {
        key = item[0];
        specificOverride = item[1];
      } else {
        key = item;
      }

      // 从存储中获取基础配置
      const base = baseFormConfigs.get(key);
      if (base) {
        // 合并基础配置和覆盖配置
        configs.push({ ...(base as any), ...specificOverride });
      }
    }
    return configs;
  }

  // 字符串形式：单个获取
  const base = baseFormConfigs.get(params);
  if (!base) return null;
  return { ...base, ...globalOverride } as any;
}

// ============================================================
// 注册配置
// ============================================================

/**
 * 注册单个表单配置
 *
 * @description 将表单配置注册到全局存储中，后续可通过 getFormConfig 获取
 *
 * @param key - 表单配置键名（唯一标识）
 * @param config - 表单配置对象
 *
 * @example
 * ```typescript
 * registerFormConfig('自定义字段', {
 *   prop: 'customField',
 *   label: '自定义字段',
 *   type: 'input',
 *   span: 12
 * });
 * ```
 */
export function registerFormConfig(key: string, config: FormConfigItem): void {
  baseFormConfigs.set(key, config);
}

/**
 * 批量注册表单配置
 *
 * @description 一次性注册多个表单配置，通常在项目初始化时调用
 * 推荐配合 formCol 辅助函数使用
 *
 * @param configs - 表单配置数组，格式为 [[key, config], ...]
 *
 * @example
 * ```typescript
 * // 在项目的 formConfigs.ts 中
 * export function setupFormConfigs() {
 *   registerFormConfigs([
 *     // 基础字段
 *     formCol('客户名称', { prop: 'customerName', type: 'input', required: true, span: 12 }),
 *     formCol('手机号', {
 *       prop: 'phone',
 *       type: 'input',
 *       span: 12,
 *       rules: [{ pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }]
 *     }),
 *
 *     // 选择字段
 *     formCol('状态', { prop: 'status', type: 'select', dictType: 'sys_status', span: 12 }),
 *     formCol('类型', { prop: 'type', type: 'radio', dictType: 'sys_type', span: 12 }),
 *
 *     // 数值字段
 *     formCol('价格', { prop: 'price', type: 'number', min: 0, precision: 2, span: 12 }),
 *
 *     // 文本字段
 *     formCol('备注', { prop: 'remark', type: 'textarea', span: 24 })
 *   ]);
 * }
 * ```
 */
export function registerFormConfigs(configs: [string, FormConfigItem][]): void {
  configs.forEach(([key, config]) => {
    baseFormConfigs.set(key, config);
  });
}

/**
 * 清空所有表单配置
 *
 * @description 清除所有已注册的表单配置，主要用于测试或重置场景
 *
 * @example
 * ```typescript
 * // 在测试中重置状态
 * beforeEach(() => {
 *   clearFormConfigs();
 * });
 * ```
 */
export function clearFormConfigs(): void {
  baseFormConfigs.clear();
}
