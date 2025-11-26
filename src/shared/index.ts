/*
 * 共享资源导出
 */

// 导出类型
export type * from "./types/dict";

// 导出工具函数
export * from "./utils/dict";
export * from "./utils/permission";
export * from "./utils/fileSelection";

// 导出字典管理器
export {
  DictManager,
  getDictManager,
  resetDictManager,
} from "./utils/DictManager";
export type { DictManagerConfig } from "./utils/DictManager";

// 导出 Hooks
export * from "./hooks";

// 导出字典 Hooks
export {
  useDict,
  useDictReactive,
  useDictLabel,
  useDictOptions,
  useDictTagType,
  getDictLabel,
  getDictLabels,
  preloadDicts,
  clearDictCache,
  isDictLoaded,
  areDictsLoaded,
} from "./hooks/useDict";

// 导出组件
export { default as DictTag } from "./components/DictTag/index.vue";
