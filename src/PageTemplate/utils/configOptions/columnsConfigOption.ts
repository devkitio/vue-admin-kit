/**
 * @file 表格列配置选项工具
 * @description 提供表格列配置的注册、获取、管理功能
 *
 * 本模块采用"注册-使用"模式：
 * 1. 项目启动时通过 registerColumnConfigs 注册通用列配置
 * 2. 页面中通过 getColumnConfig 按名称获取配置
 *
 * 这种模式的优点：
 * - 列配置集中管理，便于维护
 * - 避免重复定义相同的列配置
 * - 支持覆盖和扩展
 *
 * @example
 * // 1. 在项目初始化时注册列配置
 * registerColumnConfigs([
 *   col('序号', { type: 'seq', minWidth: 100 }),
 *   col('客户名称', { field: 'customerName', minWidth: 400 }),
 *   col('状态', { field: 'status', dictType: 'sys_status' })
 * ]);
 *
 * // 2. 在页面中使用
 * const columns = getColumnConfig(['序号', '客户名称', '状态']);
 */

import type { ColumnConfigItem } from "../../types/index";

// ============================================================
// 辅助函数
// ============================================================

/**
 * 创建列配置的辅助函数
 *
 * @description 将 key 作为默认 title，简化列配置的编写
 * 如果 config 中传入了 title，则会覆盖默认值
 *
 * @param key - 配置键名，同时作为默认 title
 * @param config - 列配置对象，可以包含 title 来覆盖默认值
 * @returns 元组 [key, config]，用于 registerColumnConfigs
 *
 * @example
 * ```typescript
 * // title 默认为 '序号'
 * col('序号', { type: 'seq', minWidth: 100 })
 *
 * // 覆盖 title 为空字符串
 * col('checkbox', { type: 'checkbox', title: '', width: 50 })
 *
 * // 覆盖 title 为其他值
 * col('月', { field: 'month', title: '业务月份' })
 * ```
 */
export const col = (
  key: string,
  config: Partial<ColumnConfigItem>
): [string, ColumnConfigItem] => [
  key,
  { title: key, ...config } as ColumnConfigItem,
];

/**
 * 创建单位格式化函数
 *
 * @description 用于表格列的数值格式化，自动添加单位后缀
 * 空值和 null 会返回空字符串
 *
 * @param unit - 单位字符串（如 '元'、'%'、'个'）
 * @returns VXE-Table 格式化函数
 *
 * @example
 * ```typescript
 * // 在列配置中使用
 * col('价格', { field: 'price', formatter: withUnit('元') })
 * // 显示效果：100 -> "100元"
 *
 * col('占比', { field: 'ratio', formatter: withUnit('%') })
 * // 显示效果：85.5 -> "85.5%"
 * ```
 */
export const withUnit = (unit: string) => {
  return ({ cellValue }: { cellValue: any }) =>
    cellValue != null && cellValue !== "" ? `${cellValue}${unit}` : "";
};

// ============================================================
// 配置存储
// ============================================================

/**
 * 列配置存储 Map
 * @description 存储所有已注册的列配置，key 为配置名称，value 为配置对象
 * 初始为空，由项目在启动时自行注册
 */
export const baseColumnConfigs = new Map<string, ColumnConfigItem>();

/**
 * 列配置键类型
 * @description 支持两种格式：
 * - string: 直接使用注册的配置
 * - [string, override]: 使用注册的配置并覆盖部分属性
 */
type ColumnKeyItem = string | [string, Partial<ColumnConfigItem>];

// ============================================================
// 获取配置
// ============================================================

/**
 * 根据预注册的列配置键获取列配置（数组形式）
 *
 * @param keys - 列配置键数组
 * @returns 列配置数组
 */
export function getColumnConfig(keys: ColumnKeyItem[]): ColumnConfigItem[];

/**
 * 根据预注册的列配置键获取单个列配置
 *
 * @param key - 列配置键名
 * @param override - 可选的覆盖配置
 * @returns 列配置对象，未找到返回 null
 */
export function getColumnConfig(
  key: string,
  override?: Partial<ColumnConfigItem>
): ColumnConfigItem | null;

/**
 * 根据预注册的列配置键获取列配置
 *
 * @description 支持两种调用方式：
 * 1. 传入数组，批量获取多个列配置
 * 2. 传入字符串，获取单个列配置
 *
 * @param params - 配置键或配置键数组
 * @param globalOverride - 全局覆盖配置（仅单个获取时有效）
 * @returns 列配置或列配置数组
 *
 * @example
 * ```typescript
 * // 批量获取
 * const columns = getColumnConfig([
 *   'checkbox',
 *   '序号',
 *   '客户名称',
 *   ['月', { title: '业务月份' }],  // 覆盖 title
 *   '状态'
 * ]);
 *
 * // 单个获取
 * const seqColumn = getColumnConfig('序号');
 *
 * // 单个获取并覆盖
 * const customSeq = getColumnConfig('序号', { minWidth: 80 });
 * ```
 */
export function getColumnConfig(
  params: string | ColumnKeyItem[],
  globalOverride: Partial<ColumnConfigItem> = {}
): ColumnConfigItem | ColumnConfigItem[] | null {
  // 数组形式：批量获取
  if (Array.isArray(params)) {
    const configs: ColumnConfigItem[] = [];

    for (const item of params) {
      let key: string;
      let specificOverride: Partial<ColumnConfigItem> = {};

      // 解析配置项格式
      if (Array.isArray(item)) {
        key = item[0];
        specificOverride = item[1];
      } else {
        key = item;
      }

      // 从存储中获取基础配置
      const base = baseColumnConfigs.get(key);
      if (base) {
        // 合并基础配置和覆盖配置
        configs.push({ ...(base as any), ...specificOverride });
      }
    }
    return configs;
  }

  // 字符串形式：单个获取
  const base = baseColumnConfigs.get(params);
  if (!base) return null;
  return { ...base, ...globalOverride } as any;
}

// ============================================================
// 注册配置
// ============================================================

/**
 * 注册单个列配置
 *
 * @description 将列配置注册到全局存储中，后续可通过 getColumnConfig 获取
 *
 * @param key - 列配置键名（唯一标识）
 * @param config - 列配置对象
 *
 * @example
 * ```typescript
 * registerColumnConfig('自定义列', {
 *   field: 'customField',
 *   title: '自定义列',
 *   minWidth: 150
 * });
 * ```
 */
export function registerColumnConfig(
  key: string,
  config: ColumnConfigItem
): void {
  baseColumnConfigs.set(key, config);
}

/**
 * 批量注册列配置
 *
 * @description 一次性注册多个列配置，通常在项目初始化时调用
 * 推荐配合 col 辅助函数使用
 *
 * @param configs - 列配置数组，格式为 [[key, config], ...]
 *
 * @example
 * ```typescript
 * // 在项目的 columnConfigs.ts 中
 * export function setupColumnConfigs() {
 *   registerColumnConfigs([
 *     // 通用列
 *     col('checkbox', { type: 'checkbox', fixed: 'left', width: 50, title: '' }),
 *     col('序号', { type: 'seq', minWidth: 100 }),
 *     col('创建时间', { field: 'createTime', sortable: true }),
 *
 *     // 业务列
 *     col('客户名称', { field: 'customerName', minWidth: 400 }),
 *     col('状态', { field: 'status', dictType: 'sys_status', displayType: 'tag' }),
 *     col('金额', { field: 'amount', formatter: withUnit('元') })
 *   ]);
 * }
 * ```
 */
export function registerColumnConfigs(
  configs: [string, ColumnConfigItem][]
): void {
  configs.forEach(([key, config]) => {
    baseColumnConfigs.set(key, config);
  });
}

/**
 * 清空所有列配置
 *
 * @description 清除所有已注册的列配置，主要用于测试或重置场景
 *
 * @example
 * ```typescript
 * // 在测试中重置状态
 * beforeEach(() => {
 *   clearColumnConfigs();
 * });
 * ```
 */
export function clearColumnConfigs(): void {
  baseColumnConfigs.clear();
}
