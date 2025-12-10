/*
 * @Date: 2025-12-10 15:30:00
 * @Description: 操作辅助工具函数
 */
import { ElMessage, ElMessageBox } from "element-plus";

export interface ConfirmOptions {
  title?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  type?: "success" | "warning" | "info" | "error";
}

/**
 * 确认操作 Hook
 * @description 封装 ElMessageBox.confirm，简化确认后执行操作的流程
 * @example
 * const { confirmAction } = useConfirmAction();
 *
 * // 基础用法
 * await confirmAction('确定删除吗？', async () => {
 *   await deleteApi(id);
 * });
 *
 * // 自定义成功消息
 * await confirmAction('确定提交吗？', submitFn, '提交成功');
 *
 * // 带回调
 * const success = await confirmAction('确定吗？', actionFn);
 * if (success) {
 *   refreshList();
 * }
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
      // 用户取消或操作失败
      return false;
    }
  };

  return { confirmAction };
}

/**
 * 直接使用的确认操作函数
 * @description 不需要 hook 形式时可直接调用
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
 * 创建状态切换操作
 * @description 用于上架/下架、启用/禁用等状态切换场景
 * @example
 * const toggleStatus = createStatusToggle(updateStatusApi, getData);
 *
 * // 在操作列中使用
 * {
 *   title: '下架',
 *   onClick: (row) => toggleStatus(row.id, '0', '确定下架吗？')
 * }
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
