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
import { usePackageAppConfig } from "@/shared/hooks/usePackageAppConfig";

/**
 * Emit 函数类型
 * @description Vue 组件的 emit 函数签名
 */
type EmitFn = (event: string, ...args: any[]) => void;

/**
 * 表格高度更新事件发射器 Hook
 *
 * @description 用于在 PageTemplate 内部统一触发表格高度更新事件
 * 当 appConfig.tableHeight 变化时，会自动触发 setTableHeight 事件
 *
 * 特性：
 * - 使用 requestAnimationFrame 节流，避免频繁触发
 * - 自动清理定时器，防止内存泄漏
 * - 支持 SSR 环境（服务端直接触发）
 *
 * @param emit - 组件的 emit 函数
 * @returns 包含 emitSetTableHeight 方法的对象
 *
 * @example
 * ```typescript
 * // 在组件 setup 中使用
 * const emit = defineEmits(['setTableHeight']);
 * const { emitSetTableHeight } = useTableHeightEmitter(emit);
 *
 * // 手动触发高度更新
 * emitSetTableHeight();
 *
 * // 自动触发：当 appConfig.tableHeight 变化时会自动触发
 * ```
 */
export function useTableHeightEmitter(emit: EmitFn) {
  // 获取应用状态存储
  const appConfig = usePackageAppConfig();

  // requestAnimationFrame ID，用于节流和清理
  let setTableHeightRafId: number | null = null;

  /**
   * 触发表格高度更新事件
   *
   * @description 使用 requestAnimationFrame 进行节流
   * 同一帧内多次调用只会触发一次事件
   */
  const emitSetTableHeight = () => {
    // SSR 环境直接触发
    if (typeof window === "undefined") {
      emit("setTableHeight");
      return;
    }

    // 如果已有待执行的帧，跳过（节流）
    if (setTableHeightRafId !== null) return;

    // 在下一帧触发事件
    setTableHeightRafId = window.requestAnimationFrame(() => {
      setTableHeightRafId = null;
      emit("setTableHeight");
    });
  };

  // 监听全局表格高度变化
  watch(
    () => appConfig.tableHeight,
    () => {
      emitSetTableHeight();
    }
  );

  // 组件卸载前清理定时器
  onBeforeUnmount(() => {
    if (setTableHeightRafId !== null && typeof window !== "undefined") {
      cancelAnimationFrame(setTableHeightRafId);
      setTableHeightRafId = null;
    }
  });

  return {
    /** 手动触发表格高度更新事件 */
    emitSetTableHeight,
  };
}
