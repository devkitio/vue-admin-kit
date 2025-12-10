/*
 * @Date: 2025-12-10 15:30:00
 * @Description: 配置定义辅助函数，提供类型提示
 */
import type { OperateColumn, pageDataType } from "@/Table/types";

/**
 * 表格工具栏按钮配置
 * @description 定义表格顶部工具栏的按钮配置，提供完整类型提示
 * @example
 * const toolbarConfig = defineTableOperations([
 *   {
 *     type: 'primary',
 *     title: '新增',
 *     icon: 'Plus',
 *     onClick: () => pageTemplateRef.value?.handleAdd(),
 *     show: (data) => data.params.status === '1',
 *     fixed: 'left'
 *   },
 *   {
 *     type: 'primary',
 *     title: '导出',
 *     icon: 'Download',
 *     fixed: 'right',
 *     onClick: (data) => exportFn(data.params)
 *   }
 * ]);
 */
export function defineTableOperations(
  config: OperateColumn[]
): OperateColumn[] {
  return config;
}

/**
 * 表格行操作列配置
 * @description 定义表格每行的操作按钮，提供完整类型提示
 * @example
 * const operateConfig = defineOperateColumns([
 *   {
 *     type: 'info',
 *     title: '详情',
 *     link: true,
 *     onClick: (row) => router.push(`/detail/${row.id}`)
 *   },
 *   {
 *     type: 'primary',
 *     title: '编辑',
 *     link: true,
 *     onClick: (row) => pageTemplateRef.value?.handleEdit(row),
 *     show: (data) => data.params.status === '1'
 *   },
 *   {
 *     type: 'danger',
 *     title: '删除',
 *     link: true,
 *     onClick: (row) => handleDelete(row)
 *   }
 * ]);
 */
export function defineOperateColumns(config: OperateColumn[]): OperateColumn[] {
  return config;
}

/**
 * 创建基于状态的显示条件
 * @description 简化 show 函数的编写
 * @example
 * const showWhenActive = showWhen('status', '1');
 * const showWhenInactive = showWhen('status', '0');
 *
 * // 在配置中使用
 * {
 *   title: '编辑',
 *   show: showWhenActive
 * }
 */
export function showWhen(
  paramKey: string,
  value: string | number | boolean
): (data: pageDataType) => boolean {
  return (data: pageDataType) => data.params?.[paramKey] === value;
}

/**
 * 创建基于多个状态的显示条件
 * @description 支持多个值的匹配
 * @example
 * const showWhenActiveOrPending = showWhenIn('status', ['1', '2']);
 */
export function showWhenIn(
  paramKey: string,
  values: (string | number | boolean)[]
): (data: pageDataType) => boolean {
  return (data: pageDataType) => values.includes(data.params?.[paramKey]);
}

/**
 * 组合多个显示条件（AND）
 * @example
 * const show = showAll(
 *   showWhen('status', '1'),
 *   showWhen('type', 'admin')
 * );
 */
export function showAll(
  ...conditions: ((data: pageDataType) => boolean)[]
): (data: pageDataType) => boolean {
  return (data: pageDataType) => conditions.every((fn) => fn(data));
}

/**
 * 组合多个显示条件（OR）
 * @example
 * const show = showAny(
 *   showWhen('status', '1'),
 *   showWhen('role', 'admin')
 * );
 */
export function showAny(
  ...conditions: ((data: pageDataType) => boolean)[]
): (data: pageDataType) => boolean {
  return (data: pageDataType) => conditions.some((fn) => fn(data));
}
