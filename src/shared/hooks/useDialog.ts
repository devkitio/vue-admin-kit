/**
 * @file useDialog.ts
 * @description 对话框状态管理 Hook
 * @module shared/hooks/useDialog
 */

import { ref, type Ref } from "vue";

/**
 * useDialog 配置选项
 */
export interface UseDialogOptions {
  /**
   * 对话框标题
   * @default ''
   */
  title?: string;

  /**
   * 初始可见状态
   * @default false
   */
  visible?: boolean;
}

/**
 * useDialog 返回值
 */
export interface UseDialogReturn {
  /** 对话框标题（响应式） */
  title: Ref<string>;

  /** 对话框可见状态（响应式） */
  visible: Ref<boolean>;

  /**
   * 打开对话框
   * @param newTitle - 可选，打开时设置新标题
   */
  openDialog: (newTitle?: string) => void;

  /** 关闭对话框 */
  closeDialog: () => void;

  /** 切换对话框显示状态 */
  toggleDialog: () => void;

  /**
   * 设置对话框标题
   * @param newTitle - 新标题
   */
  setTitle: (newTitle: string) => void;
}

/**
 * 对话框状态管理 Hook
 *
 * @description 提供对话框的显示/隐藏状态和标题管理
 *
 * @param options - 配置选项
 * @returns 对话框状态和控制方法
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * import { useDialog } from 'vue-admin-kit'
 *
 * const { visible, title, openDialog, closeDialog } = useDialog({
 *   title: '新增用户'
 * })
 *
 * // 打开对话框
 * const handleAdd = () => {
 *   openDialog('新增用户')
 * }
 *
 * // 编辑时打开
 * const handleEdit = (row: any) => {
 *   openDialog('编辑用户')
 * }
 * </script>
 *
 * <template>
 *   <el-dialog v-model="visible" :title="title">
 *     <!-- 对话框内容 -->
 *   </el-dialog>
 * </template>
 * ```
 *
 * @example
 * ```ts
 * // 多个对话框
 * const addDialog = useDialog({ title: '新增' })
 * const editDialog = useDialog({ title: '编辑' })
 * const detailDialog = useDialog({ title: '详情' })
 * ```
 */
export function useDialog(options?: UseDialogOptions): UseDialogReturn {
  const { title: initialTitle = "", visible: initialVisible = false } =
    options || {};

  const visible = ref(initialVisible);
  const title = ref(initialTitle);

  /**
   * 打开对话框
   * @param newTitle - 可选，打开时设置新标题
   */
  const openDialog = (newTitle?: string) => {
    if (newTitle !== undefined) {
      title.value = newTitle;
    }
    visible.value = true;
  };

  /**
   * 关闭对话框
   */
  const closeDialog = () => {
    visible.value = false;
  };

  /**
   * 切换对话框显示状态
   */
  const toggleDialog = () => {
    visible.value = !visible.value;
  };

  /**
   * 设置对话框标题
   * @param newTitle - 新标题
   */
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
