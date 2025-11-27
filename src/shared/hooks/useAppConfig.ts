/*
 * 简化版的应用配置 Hook
 * 用于替代原项目的 useAppStore
 */
import { ref } from "vue";
import { useStorage } from "@vueuse/core";
import { usePageTemplateConfig } from "@/PageTemplate/config";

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

type AppConfigStore = ReturnType<typeof createAppConfig>;
let cachedStore: AppConfigStore | null = null;

export function useAppConfig(): AppConfigStore {
  if (!cachedStore) {
    cachedStore = createAppConfig();
  }
  return cachedStore;
}

// 导出兼容原项目的接口
export const useAppStore = useAppConfig;
