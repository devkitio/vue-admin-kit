/**
 * @file 对话框状态管理 Hook
 * @description 提供表单弹窗和详情弹窗的状态管理
 * @module PageTemplate/hooks/useDialogState
 */

import { ref } from "vue";

/**
 * 对话框状态管理 Hook
 *
 * @description 管理 PageTemplate 中表单弹窗和详情弹窗的状态，包括：
 * - 弹窗显隐控制
 * - 加载状态管理
 * - 表单/详情数据管理
 * - 编辑模式标识
 *
 * @returns 返回对话框状态和操作方法
 *
 * @example
 * ```ts
 * const {
 *   detailVisible,
 *   formVisible,
 *   dialogLoading,
 *   openDetail,
 *   openForm,
 *   resetFormState
 * } = useDialogState();
 *
 * // 打开详情弹窗
 * openDetail();
 *
 * // 打开新增表单
 * openForm('新增用户', false);
 *
 * // 打开编辑表单
 * openForm('编辑用户', true);
 * ```
 */
export function useDialogState() {
  const detailVisible = ref(false); // 详情弹窗可见状态
  const formVisible = ref(false); // 表单弹窗可见状态
  const dialogLoading = ref(false); // 弹窗内容加载状态
  const submitLoading = ref(false); // 表单提交加载状态
  const formTitle = ref(""); // 表单弹窗标题
  const isEdit = ref(false); // 是否为编辑模式

  // 使用泛型来提供更好的类型支持，默认为 Record<string, any>
  const detailData = ref<Record<string, any>>({}); // 详情数据
  const formData = ref<Record<string, any>>({}); // 表单数据

  /**
   * 重置详情弹窗状态
   * @description 关闭详情弹窗并清空数据
   */
  function resetDetailState() {
    detailData.value = {};
    detailVisible.value = false;
    dialogLoading.value = false;
  }

  /**
   * 重置表单弹窗状态
   * @description 关闭表单弹窗并清空数据和状态
   */
  function resetFormState() {
    formData.value = {};
    formVisible.value = false;
    submitLoading.value = false;
    isEdit.value = false;
  }

  /**
   * 打开详情弹窗
   * @description 显示详情弹窗并设置加载状态
   */
  function openDetail() {
    detailVisible.value = true;
    dialogLoading.value = true;
    detailData.value = {};
  }

  /**
   * 打开表单弹窗
   * @param title - 弹窗标题
   * @param editMode - 是否为编辑模式
   */
  function openForm(title: string, editMode: boolean) {
    formTitle.value = title;
    isEdit.value = editMode;
    formVisible.value = true;
    if (editMode) {
      dialogLoading.value = true;
    }
  }

  return {
    detailVisible, // 详情弹窗可见状态
    formVisible, // 表单弹窗可见状态
    dialogLoading, // 弹窗内容加载状态
    submitLoading, // 表单提交加载状态
    formTitle, // 表单弹窗标题
    isEdit, // 是否为编辑模式
    detailData, // 详情数据
    formData, // 表单数据
    resetDetailState, // 重置详情弹窗状态
    resetFormState, // 重置表单弹窗状态
    openDetail, // 打开详情弹窗
    openForm, // 打开表单弹窗
  };
}
