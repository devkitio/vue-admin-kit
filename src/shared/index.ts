/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-10 18:00:00
 * @FilePath: /PageTemplate/src/shared/index.ts
 * @Description: 共享资源统一导出
 */

/**
 * 共享模块
 *
 * @description 导出 PageTemplate 包的共享资源，包括：
 * - 类型定义（字典类型等）
 * - 字典管理器（DictManager - 核心单例）
 * - 字典 Hooks（useDict、useDictReactive 等）
 * - 字典 Store（useDictStore - 兼容层）
 * - 工具函数（权限、文件选择等）
 * - 组件（DictTag 等）
 *
 * @module shared
 */

// ============================================================
// 类型导出
// ============================================================
export type {
  DictLoadOptions,
  DictLoadResult,
  DictDataOption,
  DictStoreState,
  DictStoreStats,
  DictConfig,
  DictAdapterConfig,
  DictApiMap,
  DictTypeConstants,
} from "@/types";

// ============================================================
// 字典核心 - DictManager（单例，所有字典操作的核心）
// ============================================================
export {
  DictManager,
  getDictManager,
  resetDictManager,
} from "./utils/DictManager";
export type { DictManagerConfig } from "./utils/DictManager";

// ============================================================
// 字典 Hooks（组件级接口，内部委托给 DictManager）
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
} from "./hooks/useDict";

// ============================================================
// 字典 Store（兼容 Pinia 风格的接口）
// ============================================================
export { useDictStore } from "./hooks/useDictStore";

// ============================================================
// 其他工具函数
// ============================================================
export * from "./utils/permission";
export * from "./utils/fileSelection";

// ============================================================
// 通用 Hooks
// ============================================================
export * from "./hooks";

// ============================================================
// 组件
// ============================================================
export { default as DictTag } from "./components/DictTag/index.vue";

// ============================================================
// 验证工具函数
// ============================================================
export {
  isPathMatch,
  isHttp,
  isExternal,
  validURL,
  validEmail,
  validPhone,
  validLowerCase,
  validUpperCase,
  validAlphabets,
  isString,
  isArray,
  isEmpty,
  isNotEmpty,
} from "./utils/validate";

// ============================================================
// 权限指令
// ============================================================
export {
  vHasPermi,
  vHasRole,
  configurePermissionDirective,
  registerPermissionDirectives,
  hasPermission,
  hasRole,
} from "./directives";
export type {
  PermissionGetter,
  RoleGetter,
  PermissionDirectiveConfig,
} from "./directives";

// ============================================================
// 兼容导出（从 dict.ts 重导出，保持向后兼容）
// ============================================================
export {
  preloadDicts as preloadDictionaries,
  getDictAsync,
  getDictsSync,
  clearAllDictCache,
} from "./utils/dict";
