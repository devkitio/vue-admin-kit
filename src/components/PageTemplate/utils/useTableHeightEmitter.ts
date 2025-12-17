/**
 * @file 表格高度更新事件发射器
 * @description 统一管理表格高度更新事件的触发
 *
 * 当全局表格高度配置变化时，自动触发 setTableHeight 事件
 * 使用 requestAnimationFrame 进行节流，避免频繁触发
 *
 * @example
 * // 在 PageTemplate 组件内部使用
 * const emit = defineEmits(['setTableHeight']);
 * const { emitSetTableHeight } = useTableHeightEmitter(emit);
 */

import { watch, onBeforeUnmount } from "vue";
import { useTableHeight } from "@/shared/hooks/useTableHeight";

/**
 * Emit 函数类型
 */
type EmitFn = (event: string, ...args: any[]) => void;

/**
 * 表格高度更新事件发射器 Hook
 *
 * @description 用于在 PageTemplate 内部统一触发表格高度更新事件
 * 当 tableHeight 变化时，会自动触发 setTableHeight 事件
 *
 * @param emit - 组件的 emit 函数
 * @returns 包含 emitSetTableHeight 方法的对象
 */
export function useTableHeightEmitter(emit: EmitFn) {
  const { tableHeight } = useTableHeight();

  let setTableHeightRafId: number | null = null;

  /**
   * 触发表格高度更新事件（节流）
   */
  const emitSetTableHeight = () => {
    if (typeof window === "undefined") {
      emit("setTableHeight");
      return;
    }

    if (setTableHeightRafId !== null) return;

    setTableHeightRafId = window.requestAnimationFrame(() => {
      setTableHeightRafId = null;
      emit("setTableHeight");
    });
  };

  // 监听表格高度变化
  watch(tableHeight, () => {
    emitSetTableHeight();
  });

  onBeforeUnmount(() => {
    if (setTableHeightRafId !== null && typeof window !== "undefined") {
      cancelAnimationFrame(setTableHeightRafId);
      setTableHeightRafId = null;
    }
  });

  return { emitSetTableHeight };
}
