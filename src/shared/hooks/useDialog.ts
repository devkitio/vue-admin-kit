/**
 * @file useDialog.ts
 * @description 对话框状态管理 Hook
 * @module shared/hooks/useDialog
 */

import { ref } from "vue";
import type { UseDialogOptions, UseDialogReturn } from "@/types";

/**
 * 对话框状态管理 Hook
 *
 * @description 提供对话框的状态管理，包括显示/隐藏控制、标题设置等功能。
 * 适用于 FormDialog、DetailDialog 等弹窗组件的状态管理
 *
 * @param options - 初始化选项
 * @param options.title - 初始标题，默认空字符串
 * @param options.visible - 初始显示状态，默认 false
 * @returns 返回对话框状态和控制方法
 *
 * @example
 * ```typescript
 * // 基础用法
 * const { visible, title, openDialog, closeDialog } = useDialog();
 *
 * // 打开对话框
 * openDialog('新增用户');
 *
 * // 关闭对话框
 * closeDialog();
 *
 * // 带初始值
 * const dialog = useDialog({
 *   title: '编辑',
 *   visible: false
 * });
 *
 * // 切换显示状态
 * dialog.toggleDialog();
 *
 * // 单独设置标题
 * dialog.setTitle('查看详情');
 * ```
 */
export function useDialog(options?: UseDialogOptions): UseDialogReturn {
  const { title: initialTitle = "", visible: initialVisible = false } =
    options || {};

  const visible = ref(initialVisible);
  const title = ref(initialTitle);

  const openDialog = (newTitle?: string) => {
    if (newTitle !== undefined) {
      title.value = newTitle;
    }
    visible.value = true;
  };

  const closeDialog = () => {
    visible.value = false;
  };

  const toggleDialog = () => {
    visible.value = !visible.value;
  };

  const setTitle = (newTitle: string) => {
    title.value = newTitle;
  };

  return {
    title,
    visible,
    openDialog,
    closeDialog,
    toggleDialog,
    setTitle,
  };
}

export default useDialog;
