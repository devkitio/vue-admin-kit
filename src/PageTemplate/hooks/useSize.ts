/*
 * @Date: 2025-11-03 13:09:36
 * @LastEditTime: 2025-12-10 12:30:00
 * @FilePath: /PageTemplate/src/PageTemplate/hooks/useSize.ts
 * @Description: 响应式尺寸钩子
 */
import { computed } from "vue";
import { usePageTemplateConfig, type FormItemSizeType } from "../config";

export function useSize() {
  const config = usePageTemplateConfig();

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
