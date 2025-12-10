/*
 * @Date: 2025-11-03 13:09:36
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/useFormItemSize.ts
 * @Description: 表单项尺寸注入 Hook
 */
import { computed, inject, unref } from "vue";

/** 表单项尺寸类型 */
type FormItemSize = "small" | "default" | "large" | "";

/**
 * 获取注入的表单项尺寸 Hook
 *
 * @description 从 Vue 的 provide/inject 机制中获取表单项尺寸配置。
 * 通常由 PageTemplate 组件在顶层 provide，子组件通过此 Hook 获取
 *
 * @param defaultSize - 默认尺寸，当未注入时使用
 * @returns 响应式的表单项尺寸计算属性
 *
 * @example
 * ```ts
 * // 在子组件中使用
 * const formItemSize = useInjectedFormItemSize('default');
 *
 * // 在模板中
 * <el-button :size="formItemSize">按钮</el-button>
 * ```
 */
export function useInjectedFormItemSize(defaultSize: FormItemSize = "") {
  const injected = inject<FormItemSize | undefined>("formItemSize", undefined);
  return computed<FormItemSize>(() => {
    const size = unref(injected);
    if (
      size === "small" ||
      size === "default" ||
      size === "large" ||
      size === ""
    ) {
      return size;
    }
    return defaultSize;
  });
}
