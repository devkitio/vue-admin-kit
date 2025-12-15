/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/useAppConfig.ts
 * @Description: 简化版的应用配置 Hook - 用于替代原项目的 useAppStore
 */
import { ref } from "vue";
import { useStorage } from "@vueuse/core";
import { usePageTemplateConfig } from "@/components/PageTemplate/config";

/**
 * 创建应用配置实例
 *
 * @description 内部工厂函数，创建应用配置的响应式状态和方法
 * @internal
 */
function createAppConfig() {
  // 组件尺寸
  const size = useStorage<"large" | "default" | "small">("size", "default");

  // 表格对齐方式
  const tableAlign = useStorage<"left" | "center" | "right">(
    "tableAlign",
    "center"
  );

  // 表格宽度和高度
  const tableWidth = ref<number>(0);
  const tableHeight = ref<number>(0);

  const { dependencies } = usePageTemplateConfig();

  let warnedHeightResolver = false;
  let warnedWidthResolver = false;

  const resolveTableHeight = async () => {
    if (dependencies.tableHeightResolver) {
      return Promise.resolve(dependencies.tableHeightResolver());
    }
    if (!warnedHeightResolver && typeof window !== "undefined") {
      warnedHeightResolver = true;
      console.warn(
        "[PageTemplate] tableHeightResolver 未配置。请在 setupPageTemplate 中提供 dependencies.tableHeightResolver 或调用 setTableHeight(value) 传入高度。"
      );
    }
    return tableHeight.value;
  };

  const resolveTableWidth = async (waitForVisible: boolean) => {
    if (dependencies.tableWidthResolver) {
      return Promise.resolve(
        dependencies.tableWidthResolver({ waitForVisible })
      );
    }
    if (!warnedWidthResolver && typeof window !== "undefined") {
      warnedWidthResolver = true;
      console.warn(
        "[PageTemplate] tableWidthResolver 未配置。请在 setupPageTemplate 中提供 dependencies.tableWidthResolver 或调用 setTableWidth(false, value) 传入宽度。"
      );
    }
    return tableWidth.value;
  };

  // 设置表格高度（可自定义覆盖）
  const setTableHeight = async (value?: number) => {
    if (typeof value === "number" && !Number.isNaN(value)) {
      tableHeight.value = value;
      return tableHeight.value;
    }

    const height = await resolveTableHeight();
    tableHeight.value =
      typeof height === "number" ? height : Number(height) || 0;
    return tableHeight.value;
  };

  // 设置表格宽度（可自定义覆盖）
  const setTableWidth = async (waitForVisible = true, value?: number) => {
    if (typeof value === "number" && !Number.isNaN(value)) {
      tableWidth.value = value;
      return tableWidth.value;
    }

    const width = await resolveTableWidth(waitForVisible);
    tableWidth.value = typeof width === "number" ? width : Number(width) || 0;
    return tableWidth.value;
  };

  // 同时刷新宽高，便于在外部一次性调用
  const refreshTableLayout = async () => {
    const [width, height] = await Promise.all([
      setTableWidth(),
      setTableHeight(),
    ]);
    return { width, height };
  };

  return {
    size,
    tableAlign,
    tableWidth,
    tableHeight,
    setTableHeight,
    setTableWidth,
    refreshTableLayout,
  };
}

/** 应用配置 Store 类型 */
type AppConfigStore = ReturnType<typeof createAppConfig>;

/** 缓存的 Store 实例（单例模式） */
let cachedStore: AppConfigStore | null = null;

/**
 * 应用配置 Hook
 *
 * @description 提供应用级配置的统一管理，包括：
 * - 组件尺寸配置（size）
 * - 表格对齐方式（tableAlign）
 * - 表格宽高计算（tableWidth、tableHeight）
 *
 * 使用单例模式，确保全局配置状态一致
 *
 * @returns 返回应用配置状态和方法
 *
 * @example
 * ```ts
 * const appConfig = useAppConfig();
 *
 * // 获取表格高度
 * const height = appConfig.tableHeight.value;
 *
 * // 刷新表格布局
 * await appConfig.refreshTableLayout();
 *
 * // 手动设置表格高度
 * await appConfig.setTableHeight(500);
 * ```
 */
export function useAppConfig(): AppConfigStore {
  if (!cachedStore) {
    cachedStore = createAppConfig();
  }
  return cachedStore;
}

/**
 * 应用 Store Hook（别名）
 *
 * @description useAppConfig 的别名，用于兼容原项目的 useAppStore 接口
 */
export const useAppStore = useAppConfig;
