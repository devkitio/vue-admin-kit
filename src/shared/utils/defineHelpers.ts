/**
 * @file 配置定义辅助函数
 * @description 提供表格操作按钮配置的类型安全辅助函数
 *
 * 本模块包含：
 * 1. defineTableOperations - 定义工具栏操作按钮
 * 2. defineOperateColumns - 定义行操作按钮
 * 3. showWhen/showWhenIn - 条件显示辅助函数
 * 4. showAll/showAny - 组合条件辅助函数
 *
 * @example
 * import {
 *   defineTableOperations,
 *   defineOperateColumns,
 *   showWhen
 * } from 'vue-admin-kit';
 */

import type { OperateColumn, pageDataType } from "@/Table/types";

// ============================================================
// 配置定义函数
// ============================================================

/**
 * 定义表格工具栏操作按钮配置
 *
 * @description 用于定义表格顶部工具栏的按钮（如新增、导出、批量删除等）
 * 提供完整的 TypeScript 类型提示，确保配置正确
 *
 * @param config - 操作按钮配置数组
 * @returns 原样返回配置数组（带类型）
 *
 * @example
 * ```typescript
 * const toolbarConfig = defineTableOperations([
 *   {
 *     type: 'primary',           // 按钮类型
 *     title: '新增',             // 按钮文字
 *     icon: 'Plus',              // 图标名称
 *     onClick: () => handleAdd(), // 点击事件
 *     hasPermi: ['system:user:add'], // 权限控制
 *     fixed: 'left'              // 固定位置
 *   },
 *   {
 *     type: 'success',
 *     title: '导出',
 *     icon: 'Download',
 *     fixed: 'right',
 *     onClick: (data) => exportFn(data.params) // data 包含当前搜索参数
 *   },
 *   {
 *     type: 'danger',
 *     title: '批量删除',
 *     icon: 'Delete',
 *     show: (data) => data.selectedRows.length > 0, // 条件显示
 *     onClick: (data) => batchDelete(data.selectedRows)
 *   }
 * ]);
 *
 * // 在 useState 中使用
 * useState({
 *   tableOptions: {
 *     tableOperationConfig: toolbarConfig
 *   }
 * });
 * ```
 */
export function defineTableOperations(
  config: OperateColumn[]
): OperateColumn[] {
  return config;
}

/**
 * 定义表格行操作列配置
 *
 * @description 用于定义表格每行的操作按钮（如编辑、删除、详情等）
 * 提供完整的 TypeScript 类型提示，确保配置正确
 *
 * @param config - 操作按钮配置数组
 * @returns 原样返回配置数组（带类型）
 *
 * @example
 * ```typescript
 * const operateConfig = defineOperateColumns([
 *   {
 *     type: 'info',
 *     title: '详情',
 *     link: true,                // 显示为链接样式
 *     onClick: (row) => router.push(`/detail/${row.id}`)
 *   },
 *   {
 *     type: 'primary',
 *     title: '编辑',
 *     link: true,
 *     hasPermi: ['system:user:edit'], // 权限控制
 *     onClick: (row) => pageTemplateRef.value?.handleEdit(row),
 *     show: showWhen('status', '1')   // 仅状态为1时显示
 *   },
 *   {
 *     type: 'danger',
 *     title: '删除',
 *     link: true,
 *     hasPermi: ['system:user:remove'],
 *     onClick: (row) => handleDelete(row)
 *   }
 * ]);
 *
 * // 在 useState 中使用
 * useState({
 *   tableOptions: {
 *     operateColumns: operateConfig
 *   }
 * });
 * ```
 */
export function defineOperateColumns(config: OperateColumn[]): OperateColumn[] {
  return config;
}

// ============================================================
// 条件显示辅助函数
// ============================================================

/**
 * 创建基于单个参数值的显示条件
 *
 * @description 简化 show 函数的编写，用于判断某个参数是否等于指定值
 * 常用于根据页面状态控制按钮显示
 *
 * @param paramKey - 参数键名（在 data.params 中查找）
 * @param value - 期望的参数值
 * @returns 显示条件函数
 *
 * @example
 * ```typescript
 * // 创建显示条件
 * const showWhenActive = showWhen('status', '1');
 * const showWhenDraft = showWhen('status', '0');
 * const showWhenAdmin = showWhen('role', 'admin');
 *
 * // 在操作列配置中使用
 * const operateColumns = [
 *   {
 *     title: '编辑',
 *     show: showWhenActive,  // 仅激活状态显示编辑按钮
 *     onClick: handleEdit
 *   },
 *   {
 *     title: '提交审核',
 *     show: showWhenDraft,   // 仅草稿状态显示提交按钮
 *     onClick: handleSubmit
 *   }
 * ];
 *
 * // 等价于手写
 * show: (data) => data.params?.status === '1'
 * ```
 */
export function showWhen(
  paramKey: string,
  value: string | number | boolean
): (data: pageDataType) => boolean {
  return (data: pageDataType) => data.params?.[paramKey] === value;
}

/**
 * 创建基于多个参数值的显示条件
 *
 * @description 判断某个参数是否在指定的值列表中
 * 适用于多个状态都需要显示同一按钮的场景
 *
 * @param paramKey - 参数键名（在 data.params 中查找）
 * @param values - 期望的参数值数组
 * @returns 显示条件函数
 *
 * @example
 * ```typescript
 * // 状态为 1 或 2 时显示
 * const showWhenActiveOrPending = showWhenIn('status', ['1', '2']);
 *
 * // 角色为 admin 或 manager 时显示
 * const showForManagers = showWhenIn('role', ['admin', 'manager']);
 *
 * // 在配置中使用
 * {
 *   title: '审批',
 *   show: showWhenActiveOrPending,
 *   onClick: handleApprove
 * }
 *
 * // 等价于手写
 * show: (data) => ['1', '2'].includes(data.params?.status)
 * ```
 */
export function showWhenIn(
  paramKey: string,
  values: (string | number | boolean)[]
): (data: pageDataType) => boolean {
  return (data: pageDataType) => values.includes(data.params?.[paramKey]);
}

// ============================================================
// 组合条件辅助函数
// ============================================================

/**
 * 组合多个显示条件（AND 逻辑）
 *
 * @description 所有条件都满足时才显示
 * 适用于需要同时满足多个条件的场景
 *
 * @param conditions - 条件函数数组
 * @returns 组合后的显示条件函数
 *
 * @example
 * ```typescript
 * // 状态为激活 且 角色为管理员 时显示
 * const showForActiveAdmin = showAll(
 *   showWhen('status', '1'),
 *   showWhen('role', 'admin')
 * );
 *
 * // 状态为激活 且 有编辑权限 且 非只读模式
 * const showEditButton = showAll(
 *   showWhen('status', '1'),
 *   showWhen('canEdit', true),
 *   (data) => !data.params?.readonly
 * );
 *
 * // 在配置中使用
 * {
 *   title: '高级编辑',
 *   show: showForActiveAdmin,
 *   onClick: handleAdvancedEdit
 * }
 * ```
 */
export function showAll(
  ...conditions: ((data: pageDataType) => boolean)[]
): (data: pageDataType) => boolean {
  return (data: pageDataType) => conditions.every((fn) => fn(data));
}

/**
 * 组合多个显示条件（OR 逻辑）
 *
 * @description 任一条件满足时就显示
 * 适用于多个条件满足其一即可的场景
 *
 * @param conditions - 条件函数数组
 * @returns 组合后的显示条件函数
 *
 * @example
 * ```typescript
 * // 状态为激活 或 角色为管理员 时显示
 * const showForActiveOrAdmin = showAny(
 *   showWhen('status', '1'),
 *   showWhen('role', 'admin')
 * );
 *
 * // 是创建者 或 是管理员 或 有特殊权限
 * const showDeleteButton = showAny(
 *   (data) => data.params?.isCreator,
 *   showWhen('role', 'admin'),
 *   (data) => data.params?.hasSpecialPermission
 * );
 *
 * // 在配置中使用
 * {
 *   title: '删除',
 *   show: showDeleteButton,
 *   onClick: handleDelete
 * }
 * ```
 */
export function showAny(
  ...conditions: ((data: pageDataType) => boolean)[]
): (data: pageDataType) => boolean {
  return (data: pageDataType) => conditions.some((fn) => fn(data));
}
