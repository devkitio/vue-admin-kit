/*
 * 简化版的屏幕尺寸配置 Hook
 * 用于替代原项目的 useScreenSizeStore
 */
import { ref, computed } from "vue";

export function useScreenSizeConfig() {
  // 屏幕尺寸
  const screenSize = ref<"small" | "default" | "large">("default");

  // 表单项尺寸
  const formItemSize = computed(() => screenSize.value);

  return {
    screenSize,
    formItemSize,
  };
}

// 导出兼容原项目的接口
export const useScreenSizeStore = useScreenSizeConfig;
