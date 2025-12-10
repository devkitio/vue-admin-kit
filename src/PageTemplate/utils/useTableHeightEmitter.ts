/*
 * @Date: 2025-11-10 21:05:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/utils/useTableHeightEmitter.ts
 * @Description: 统一触发表格高度更新事件
 */
import { watch, onBeforeUnmount } from "vue";
import { useAppStore } from "@/store/modules/app";

type EmitFn = (event: string, ...args: any[]) => void;

/**
 * 用于在 PageTemplate 内部统一触发表格高度更新事件
 * @param emit 组件 emit 函数，用于触发 setTableHeight 事件
 */
export function useTableHeightEmitter(emit: EmitFn) {
  const appStore = useAppStore();
  let setTableHeightRafId: number | null = null;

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

  watch(
    () => appStore.tableHeight,
    () => {
      emitSetTableHeight();
    }
  );

  onBeforeUnmount(() => {
    if (setTableHeightRafId !== null && typeof window !== "undefined") {
      cancelAnimationFrame(setTableHeightRafId);
      setTableHeightRafId = null;
    }
  });

  return {
    emitSetTableHeight,
  };
}
