/*
 * 简化版的应用配置 Hook
 * 用于替代原项目的 useAppStore
 */
import { ref, computed } from "vue";
import { useStorage } from "@vueuse/core";

export function useAppConfig() {
  // 组件尺寸
  const size = useStorage<"large" | "default" | "small">("size", "default");

  // 表格对齐方式
  const tableAlign = useStorage<"left" | "center" | "right">(
    "tableAlign",
    "center"
  );

  // 表格宽度和高度
  const tableWidth = ref<number>(0);
  const tableHeight = ref<number>(600);

  // 设置表格高度
  const setTableHeight = async () => {
    await new Promise((resolve) => setTimeout(resolve, 100));
    // 简化版：使用固定高度或从窗口计算
    const windowHeight = window.innerHeight;
    tableHeight.value = Math.max(400, windowHeight - 300);
  };

  // 设置表格宽度
  const setTableWidth = async () => {
    await new Promise((resolve) => setTimeout(resolve, 100));
    tableWidth.value = window.innerWidth - 280; // 减去侧边栏宽度
  };

  return {
    size,
    tableAlign,
    tableWidth,
    tableHeight,
    setTableHeight,
    setTableWidth,
  };
}

// 导出兼容原项目的接口
export const useAppStore = useAppConfig;
