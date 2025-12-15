/**
 * @file 操作辅助工具函数
 * @description 提供常用的操作确认、状态切换等辅助函数
 * @module shared/utils/actionHelpers
 */

import { ElMessage, ElMessageBox } from "element-plus";
import type { ConfirmOptions } from "@/types";

/**
 * 确认操作 Hook
 */
export function useConfirmAction() {
  const confirmAction = async (
    message: string,
    action: () => Promise<any>,
    successMsg: string | false = "操作成功",
    options?: ConfirmOptions
  ): Promise<boolean> => {
    const {
      title = "提示",
      confirmButtonText = "确定",
      cancelButtonText = "取消",
      type = "warning",
    } = options || {};

    try {
      await ElMessageBox.confirm(message, title, {
        confirmButtonText,
        cancelButtonText,
        type,
      });

      await action();

      if (successMsg !== false) {
        ElMessage.success(successMsg);
      }

      return true;
    } catch {
      return false;
    }
  };

  return { confirmAction };
}

/**
 * 确认操作函数（直接调用）
 */
export async function confirmAction(
  message: string,
  action: () => Promise<any>,
  successMsg: string | false = "操作成功",
  options?: ConfirmOptions
): Promise<boolean> {
  const { confirmAction: fn } = useConfirmAction();
  return fn(message, action, successMsg, options);
}

/**
 * 创建状态切换操作函数
 */
export function createStatusToggle(
  updateApi: (params: { id: string | number; status: string }) => Promise<any>,
  refreshFn?: () => void
) {
  return async (
    id: string | number,
    status: string,
    message: string,
    successMsg = "操作成功"
  ): Promise<boolean> => {
    const success = await confirmAction(
      message,
      async () => {
        await updateApi({ id, status });
      },
      successMsg
    );

    if (success && refreshFn) {
      refreshFn();
    }

    return success;
  };
}
