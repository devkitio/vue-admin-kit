/**
 * @file 操作辅助工具函数
 * @description 提供常用的操作确认、状态切换等辅助函数
 *
 * 本模块包含：
 * 1. useConfirmAction - 确认操作 Hook
 * 2. confirmAction - 确认操作函数（直接调用）
 * 3. createStatusToggle - 状态切换函数工厂
 *
 * @example
 * // 使用确认操作
 * import { confirmAction } from 'vue-admin-kit';
 *
 * await confirmAction('确定删除吗？', async () => {
 *   await deleteApi(id);
 * });
 */

import { ElMessage, ElMessageBox } from "element-plus";

// ============================================================
// 类型定义
// ============================================================

/**
 * 确认弹窗配置选项
 * @description 自定义确认弹窗的外观和行为
 */
export interface ConfirmOptions {
  /**
   * 弹窗标题
   * @default '提示'
   */
  title?: string;

  /**
   * 确认按钮文字
   * @default '确定'
   */
  confirmButtonText?: string;

  /**
   * 取消按钮文字
   * @default '取消'
   */
  cancelButtonText?: string;

  /**
   * 弹窗类型（影响图标和颜色）
   * @default 'warning'
   */
  type?: "success" | "warning" | "info" | "error";
}

// ============================================================
// Hook 形式
// ============================================================

/**
 * 确认操作 Hook
 *
 * @description 封装 ElMessageBox.confirm，简化确认后执行操作的流程
 * 适用于需要在组件内多次使用确认操作的场景
 *
 * @returns 包含 confirmAction 方法的对象
 *
 * @example
 * ```typescript
 * // 在组件中使用
 * const { confirmAction } = useConfirmAction();
 *
 * // 基础用法 - 删除确认
 * const handleDelete = async (id: string) => {
 *   await confirmAction('确定删除该记录吗？', async () => {
 *     await deleteApi(id);
 *     refreshList();
 *   });
 * };
 *
 * // 自定义成功消息
 * const handleSubmit = async () => {
 *   await confirmAction('确定提交吗？', submitFn, '提交成功');
 * };
 *
 * // 不显示成功消息
 * await confirmAction('确定吗？', actionFn, false);
 *
 * // 带返回值判断
 * const success = await confirmAction('确定吗？', actionFn);
 * if (success) {
 *   console.log('操作成功');
 * } else {
 *   console.log('用户取消或操作失败');
 * }
 *
 * // 自定义弹窗配置
 * await confirmAction('确定删除吗？', deleteFn, '删除成功', {
 *   title: '删除确认',
 *   type: 'error',
 *   confirmButtonText: '删除',
 *   cancelButtonText: '返回'
 * });
 * ```
 */
export function useConfirmAction() {
  /**
   * 执行确认操作
   *
   * @param message - 确认提示消息
   * @param action - 确认后执行的异步操作
   * @param successMsg - 成功后的提示消息，传 false 则不显示
   * @param options - 弹窗配置选项
   * @returns Promise<boolean> - 操作是否成功执行
   */
  const confirmAction = async (
    message: string,
    action: () => Promise<any>,
    successMsg: string | false = "操作成功",
    options?: ConfirmOptions
  ): Promise<boolean> => {
    // 解构配置，设置默认值
    const {
      title = "提示",
      confirmButtonText = "确定",
      cancelButtonText = "取消",
      type = "warning",
    } = options || {};

    try {
      // 显示确认弹窗，等待用户操作
      await ElMessageBox.confirm(message, title, {
        confirmButtonText,
        cancelButtonText,
        type,
      });

      // 用户点击确认，执行操作
      await action();

      // 显示成功消息（如果配置了）
      if (successMsg !== false) {
        ElMessage.success(successMsg);
      }

      return true;
    } catch {
      // 用户点击取消或操作执行失败
      // 不抛出错误，返回 false 让调用方判断
      return false;
    }
  };

  return { confirmAction };
}

// ============================================================
// 直接调用形式
// ============================================================

/**
 * 确认操作函数（直接调用）
 *
 * @description 不需要 Hook 形式时可直接调用此函数
 * 功能与 useConfirmAction 返回的 confirmAction 完全相同
 *
 * @param message - 确认提示消息
 * @param action - 确认后执行的异步操作
 * @param successMsg - 成功后的提示消息，传 false 则不显示
 * @param options - 弹窗配置选项
 * @returns Promise<boolean> - 操作是否成功执行
 *
 * @example
 * ```typescript
 * import { confirmAction } from 'vue-admin-kit';
 *
 * // 在任意位置直接调用
 * const handleDelete = async (id: string) => {
 *   const success = await confirmAction(
 *     '确定删除该记录吗？',
 *     () => deleteApi(id),
 *     '删除成功'
 *   );
 *
 *   if (success) {
 *     refreshList();
 *   }
 * };
 * ```
 */
export async function confirmAction(
  message: string,
  action: () => Promise<any>,
  successMsg: string | false = "操作成功",
  options?: ConfirmOptions
): Promise<boolean> {
  // 复用 Hook 内部实现
  const { confirmAction: fn } = useConfirmAction();
  return fn(message, action, successMsg, options);
}

// ============================================================
// 状态切换工厂
// ============================================================

/**
 * 创建状态切换操作函数
 *
 * @description 用于创建上架/下架、启用/禁用等状态切换场景的操作函数
 * 封装了确认弹窗、API 调用、列表刷新的完整流程
 *
 * @param updateApi - 更新状态的 API 函数
 * @param updateApi.params.id - 记录 ID
 * @param updateApi.params.status - 目标状态值
 * @param refreshFn - 操作成功后的刷新函数（可选）
 * @returns 状态切换函数
 *
 * @example
 * ```typescript
 * import { createStatusToggle } from 'vue-admin-kit';
 *
 * // 创建状态切换函数
 * const toggleStatus = createStatusToggle(
 *   // API 函数
 *   (params) => updateProductStatus(params),
 *   // 刷新函数
 *   () => getProductList()
 * );
 *
 * // 在表格操作列中使用
 * const operateColumns = [
 *   {
 *     title: '上架',
 *     show: (row) => row.status === '0',
 *     onClick: (row) => toggleStatus(row.id, '1', '确定上架该商品吗？', '上架成功')
 *   },
 *   {
 *     title: '下架',
 *     show: (row) => row.status === '1',
 *     onClick: (row) => toggleStatus(row.id, '0', '确定下架该商品吗？', '下架成功')
 *   }
 * ];
 *
 * // 也可以在按钮点击事件中使用
 * const handleToggle = async () => {
 *   const success = await toggleStatus(
 *     currentRow.id,
 *     currentRow.status === '1' ? '0' : '1',
 *     `确定${currentRow.status === '1' ? '禁用' : '启用'}吗？`
 *   );
 *
 *   if (success) {
 *     console.log('状态切换成功');
 *   }
 * };
 * ```
 */
export function createStatusToggle(
  updateApi: (params: { id: string | number; status: string }) => Promise<any>,
  refreshFn?: () => void
) {
  /**
   * 执行状态切换
   *
   * @param id - 记录 ID
   * @param status - 目标状态值
   * @param message - 确认提示消息
   * @param successMsg - 成功提示消息
   * @returns Promise<boolean> - 操作是否成功
   */
  return async (
    id: string | number,
    status: string,
    message: string,
    successMsg = "操作成功"
  ): Promise<boolean> => {
    // 使用 confirmAction 执行确认操作
    const success = await confirmAction(
      message,
      async () => {
        // 调用更新 API
        await updateApi({ id, status });
      },
      successMsg
    );

    // 操作成功且配置了刷新函数，则刷新列表
    if (success && refreshFn) {
      refreshFn();
    }

    return success;
  };
}
