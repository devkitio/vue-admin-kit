/**
 * @file useDialog.ts
 * @description 对话框状态管理 Hook
 * @module shared/hooks/useDialog
 */

import { ref } from "vue";
import type { UseDialogOptions, UseDialogReturn } from "@/types";

/**
 * 对话框状态管理 Hook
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
