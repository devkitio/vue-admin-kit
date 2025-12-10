/*
 * @Date: 2025-11-03 13:09:36
 * @LastEditTime: 2025-12-10 12:30:00
 * @FilePath: /PageTemplate/src/PageTemplate/hooks/useSize.ts
 * @Description: 响应式尺寸钩子
 */
import { computed } from "vue";
import { usePageTemplateConfig, type FormItemSizeType } from "../config";

/**
 * 尺寸配置 Hook
 *
 * @description 提供响应式的表单项尺寸配置，从全局配置中读取并支持动态更新。
 * 支持 getter 函数形式的配置，实现与外部状态（如 Pinia store）的联动
 *
 * @returns 返回 formItemSize 计算属性
 *
 * @example
 * ```ts
 * const { formItemSize } = useSize();
 *
 * // 在模板中使用
 * <el-form :size="formItemSize">
 *   ...
 * </el-form>
 *
 * // 配置示例（在 setupPageTemplate 中）
 * setupPageTemplate({
 *   ui: {
 *     // 静态值
 *     formItemSize: 'small',
 *     // 或响应式 getter
 *     formItemSize: () => appStore.size
 *   }
 * });
 * ```
 */
export function useSize() {
  const config = usePageTemplateConfig();

  /**
   * 表单项尺寸
   * @description 响应式计算属性，支持 'large' | 'default' | 'small'
   */
  const formItemSize = computed<FormItemSizeType>(() => {
    const sizeConfig = config.ui.formItemSize;
    // 支持 getter 函数（响应式）
    const size = typeof sizeConfig === "function" ? sizeConfig() : sizeConfig;
    if (size === "large" || size === "small" || size === "default") {
      return size;
    }
    return "default";
  });

  return { formItemSize };
}
