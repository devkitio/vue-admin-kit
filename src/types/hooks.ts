/**
 * @file Hook 相关类型定义
 * @description 定义各种 Hook 使用的类型
 * @module types/hooks
 */

import type { Ref } from "./base";

// ============================================================
// useDialog 类型
// ============================================================

/** useDialog 配置选项 */
export interface UseDialogOptions {
  /** 对话框标题 */
  title?: string;
  /** 初始可见状态 */
  visible?: boolean;
}

/** useDialog 返回值 */
export interface UseDialogReturn {
  title: Ref<string>;
  visible: Ref<boolean>;
  openDialog: (newTitle?: string) => void;
  closeDialog: () => void;
  toggleDialog: () => void;
  setTitle: (newTitle: string) => void;
}

// ============================================================
// 确认操作类型
// ============================================================

/** 确认弹窗类型 */
export type ConfirmType = "success" | "warning" | "info" | "error";

/** 确认弹窗配置选项 */
export interface ConfirmOptions {
  /** 弹窗标题 */
  title?: string;
  /** 确认按钮文字 */
  confirmButtonText?: string;
  /** 取消按钮文字 */
  cancelButtonText?: string;
  /** 弹窗类型 */
  type?: ConfirmType;
}
