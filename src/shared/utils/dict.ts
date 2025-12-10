/*
 * @Date: 2025-10-23 16:59:32
 * @LastEditTime: 2025-12-10 17:22:59
 * @FilePath: /ruoyi/PageTemplate/src/shared/utils/dict.ts
 * @Description: 字典工具类 - 兼容层，统一重导出
 */

/**
 * 字典工具模块
 *
 * @description 本模块为兼容层，统一从 useDict.ts 和 DictManager.ts 重导出。
 * 推荐直接使用：
 * - Hooks: `import { useDict, useDictReactive } from 'vue-admin-kit'`
 * - 工具函数: `import { getDictLabel, preloadDicts } from 'vue-admin-kit'`
 *
 * @module shared/utils/dict
 */

// ============================================================
// 从 useDict.ts 重导出 Hooks 和便捷函数
// ============================================================
export {
  // Hooks
  useDict,
  useDictReactive,
  useDictLabel,
  useDictOptions,
  useDictTagType,
  // 便捷函数
  getDictLabel,
  getDictLabels,
  preloadDicts,
  clearDictCache,
  isDictLoaded,
  areDictsLoaded,
} from "../hooks/useDict";

// ============================================================
// 从 DictManager.ts 重导出管理器
// ============================================================
export { getDictManager, resetDictManager, DictManager } from "./DictManager";
export type { DictManagerConfig } from "./DictManager";

// ============================================================
// 从 useDictStore.ts 重导出 Store Hook
// ============================================================
export { useDictStore } from "../hooks/useDictStore";

// ============================================================
// 类型导出
// ============================================================
export type {
  DictLoadOptions,
  DictLoadResult,
  DictDataOption,
} from "../types/dict";

// ============================================================
// 兼容别名（保持向后兼容）
// ============================================================

/**
 * 预加载字典数据（别名）
 * @deprecated 请使用 preloadDicts
 */
export { preloadDicts as preloadDictionaries } from "../hooks/useDict";

/**
 * 异步获取字典数据
 * @deprecated 请使用 getDictManager().load()
 */
export async function getDictAsync(
  dictType: string,
  options: import("../types/dict").DictLoadOptions = {}
): Promise<import("../types/dict").DictDataOption[]> {
  const { getDictManager } = await import("./DictManager");
  return getDictManager().load(dictType, options);
}

/**
 * 批量获取字典数据（同步）
 * @deprecated 请使用 getDictManager().get()
 */
export function getDictsSync(
  dictTypes: string[]
): Record<string, import("../types/dict").DictDataOption[]> {
  const { getDictManager } = require("./DictManager");
  const manager = getDictManager();
  const result: Record<string, import("../types/dict").DictDataOption[]> = {};
  dictTypes.forEach((dictType) => {
    result[dictType] = manager.get(dictType) || [];
  });
  return result;
}

/**
 * 清除所有字典缓存（别名）
 * @deprecated 请使用 clearDictCache()
 */
export function clearAllDictCache(): void {
  const { getDictManager } = require("./DictManager");
  getDictManager().clear();
}
