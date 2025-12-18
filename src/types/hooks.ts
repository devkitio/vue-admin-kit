/**
 * @file Hook 相关类型定义
 * @description 定义各种 Hook 使用的类型
 * @module types/hooks
 */

import type { Ref } from "./base";

// ============================================================
// useDialog 类型
// ============================================================

/**
 * useDialog 配置选项
 * @description useDialog Hook 的初始化参数
 *
 * @example
 * ```ts
 * const dialog = useDialog({ title: '新增用户', visible: false })
 * ```
 */
export interface UseDialogOptions {
  title?: string; // 对话框标题
  visible?: boolean; // 初始可见状态，默认 false
}

/**
 * useDialog 返回值
 * @description useDialog Hook 返回的响应式数据和方法
 *
 * @example
 * ```ts
 * import { useDialog } from 'vue-admin-kit'
 *
 * const { visible, title, openDialog, closeDialog } = useDialog({ title: '新增' })
 *
 * // 打开对话框
 * const handleAdd = () => openDialog()
 *
 * // 打开并设置新标题
 * const handleEdit = (row) => openDialog(`编辑 ${row.name}`)
 *
 * // 关闭对话框
 * const handleClose = () => closeDialog()
 *
 * // 在模板中使用
 * // <el-dialog v-model="visible" :title="title">...</el-dialog>
 * ```
 */
export interface UseDialogReturn {
  title: Ref<string>; // 对话框标题（响应式）
  visible: Ref<boolean>; // 可见状态（响应式）
  openDialog: (newTitle?: string) => void; // 打开对话框，newTitle 为可选的新标题
  closeDialog: () => void; // 关闭对话框
  toggleDialog: () => void; // 切换对话框显示/隐藏状态
  setTitle: (newTitle: string) => void; // 设置对话框标题，newTitle 为新标题
}

// ============================================================
// 确认操作类型
// ============================================================

/**
 * 确认弹窗类型
 * @description 确认弹窗的样式类型
 */
export type ConfirmType = "success" | "warning" | "info" | "error";

/**
 * 确认弹窗配置选项
 * @description 确认弹窗的配置参数，用于 confirmAction 函数
 *
 * @example
 * ```ts
 * import { confirmAction } from 'vue-admin-kit'
 *
 * // 基础用法
 * await confirmAction('确定删除吗？', deleteApi)
 *
 * // 自定义配置
 * await confirmAction('确定提交吗？', submitApi, '提交成功', {
 *   title: '提示',
 *   type: 'warning',
 *   confirmButtonText: '确定提交',
 *   cancelButtonText: '再想想'
 * })
 * ```
 */
export interface ConfirmOptions {
  title?: string; // 弹窗标题，默认 '提示'
  confirmButtonText?: string; // 确认按钮文字，默认 '确定'
  cancelButtonText?: string; // 取消按钮文字，默认 '取消'
  type?: ConfirmType; // 弹窗类型，影响图标和颜色
}
