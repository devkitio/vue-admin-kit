/**
 * @file 应用配置 Hook
 * @description 管理用户偏好设置（持久化到 localStorage）
 * @module shared/hooks/usePackageAppConfig
 */
import { ref } from "vue";
import { useStorage } from "@vueuse/core";

/**
 * 创建应用配置实例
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

  // 表格大小
  const tableSize = useStorage<"medium" | "small" | "mini">(
    "tableSize",
    "medium"
  );

  // 表格宽度
  const tableWidth = ref<number>(0);

  return {
    size,
    tableAlign,
    tableWidth,
    tableSize,
  };
}

/** 应用配置 Store 类型 */
type AppConfigStore = ReturnType<typeof createAppConfig>;

/** 缓存的 Store 实例（单例模式） */
let cachedStore: AppConfigStore | null = null;

/**
 * 应用配置 Hook
 *
 * @description 提供用户偏好设置的统一管理（持久化到 localStorage）：
 * - 组件尺寸配置（size）
 * - 表格对齐方式（tableAlign）
 * - 表格大小（tableSize）
 * - 表格宽度（tableWidth）
 *
 * @example
 * ```ts
 * const appConfig = usePackageAppConfig();
 *
 * // 获取/设置表格对齐方式
 * console.log(appConfig.tableAlign.value);
 * appConfig.tableAlign.value = 'left';
 * ```
 */
export function usePackageAppConfig(): AppConfigStore {
  if (!cachedStore) {
    cachedStore = createAppConfig();
  }
  return cachedStore;
}

/**
 * 重置应用配置（用于测试）
 */
export function resetPackageAppConfig(): void {
  cachedStore = null;
}
