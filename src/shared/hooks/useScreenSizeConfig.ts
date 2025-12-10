/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/useScreenSizeConfig.ts
 * @Description: 简化版的屏幕尺寸配置 Hook - 用于替代原项目的 useScreenSizeStore
 */
import { ref, computed } from "vue";

/**
 * 屏幕尺寸配置 Hook
 *
 * @description 提供屏幕尺寸相关的响应式状态，用于根据屏幕大小调整组件尺寸
 *
 * @returns 返回屏幕尺寸状态
 *
 * @example
 * ```ts
 * const { screenSize, formItemSize } = useScreenSizeConfig();
 *
 * // 根据屏幕尺寸设置组件大小
 * <el-form :size="formItemSize">
 *   ...
 * </el-form>
 * ```
 */
export function useScreenSizeConfig() {
  /**
   * 屏幕尺寸
   * @description 可选值：'small' | 'default' | 'large'
   */
  const screenSize = ref<"small" | "default" | "large">("default");

  /**
   * 表单项尺寸
   * @description 与屏幕尺寸联动
   */
  const formItemSize = computed(() => screenSize.value);

  return {
    /** 屏幕尺寸（响应式） */
    screenSize,
    /** 表单项尺寸（计算属性） */
    formItemSize,
  };
}

/**
 * 屏幕尺寸 Store Hook（别名）
 *
 * @description useScreenSizeConfig 的别名，用于兼容原项目的 useScreenSizeStore 接口
 */
export const useScreenSizeStore = useScreenSizeConfig;
