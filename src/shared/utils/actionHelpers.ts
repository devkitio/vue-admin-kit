/**
 * @file 操作辅助工具函数
 * @description 提供常用的操作确认、状态切换等辅助函数
 * @module shared/utils/actionHelpers
 */

import { ElMessage, ElMessageBox } from "element-plus";
import type { ConfirmOptions } from "@/types";

/**
 * 确认操作 Hook
 *
 * @description 提供带确认弹窗的操作执行功能，封装了 ElMessageBox.confirm 的调用逻辑
 *
 * @returns 返回包含 confirmAction 方法的对象
 *
 * @example
 * ```typescript
 * const { confirmAction } = useConfirmAction();
 *
 * // 基础用法
 * const success = await confirmAction(
 *   '确定要删除吗？',
 *   () => api.delete(id)
 * );
 *
 * // 自定义成功消息
 * await confirmAction(
 *   '确定要提交吗？',
 *   () => api.submit(data),
 *   '提交成功'
 * );
 *
 * // 不显示成功消息
 * await confirmAction(
 *   '确定要执行吗？',
 *   () => api.execute(),
 *   false
 * );
 * ```
 */
export function useConfirmAction() {
  /**
   * 执行带确认弹窗的操作
   *
   * @param message - 确认弹窗的提示消息
   * @param action - 确认后执行的异步操作函数
   * @param successMsg - 操作成功后的提示消息，传 false 则不显示
   * @param options - 确认弹窗的配置选项
   * @returns 操作是否成功执行
   */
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
 *
 * @description useConfirmAction 的便捷封装，可直接调用而无需先获取 Hook
 *
 * @param message - 确认弹窗的提示消息
 * @param action - 确认后执行的异步操作函数
 * @param successMsg - 操作成功后的提示消息，传 false 则不显示，默认 "操作成功"
 * @param options - 确认弹窗的配置选项
 * @returns 操作是否成功执行
 *
 * @example
 * ```typescript
 * // 直接调用
 * const success = await confirmAction(
 *   '确定要删除这条记录吗？',
 *   () => api.deleteRecord(id),
 *   '删除成功'
 * );
 *
 * if (success) {
 *   // 刷新列表
 *   getData();
 * }
 * ```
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
 *
 * @description 创建一个用于切换数据状态的函数，内置确认弹窗和成功提示。
 * 适用于启用/禁用、上架/下架等状态切换场景
 *
 * @param updateApi - 状态更新接口，接收 { id, status } 参数
 * @param refreshFn - 可选的刷新回调函数，状态切换成功后调用
 * @returns 返回状态切换函数
 *
 * @example
 * ```typescript
 * // 创建状态切换函数
 * const toggleStatus = createStatusToggle(
 *   api.updateStatus,
 *   () => getData()
 * );
 *
 * // 在操作列中使用
 * const operateColumns = [
 *   {
 *     title: '启用',
 *     show: showWhen('status', '0'),
 *     onClick: (row) => toggleStatus(row.id, '1', '确定要启用吗？', '启用成功')
 *   },
 *   {
 *     title: '禁用',
 *     show: showWhen('status', '1'),
 *     onClick: (row) => toggleStatus(row.id, '0', '确定要禁用吗？', '禁用成功')
 *   }
 * ];
 * ```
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
