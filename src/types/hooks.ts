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
 */
export interface UseDialogOptions {
  title?: string; // 对话框标题
  visible?: boolean; // 初始可见状态
}

/**
 * useDialog 返回值
 * @description useDialog Hook 返回的响应式数据和方法
 */
export interface UseDialogReturn {
  title: Ref<string>; // 对话框标题（响应式）
  visible: Ref<boolean>; // 可见状态（响应式）
  openDialog: (newTitle?: string) => void; // 打开对话框
  closeDialog: () => void; // 关闭对话框
  toggleDialog: () => void; // 切换对话框状态
  setTitle: (newTitle: string) => void; // 设置标题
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
 * @description 确认弹窗的配置参数
 */
export interface ConfirmOptions {
  title?: string; // 弹窗标题
  confirmButtonText?: string; // 确认按钮文字
  cancelButtonText?: string; // 取消按钮文字
  type?: ConfirmType; // 弹窗类型
}
