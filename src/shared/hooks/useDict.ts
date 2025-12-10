/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-10 18:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/useDict.ts
 * @Description: 字典 Hooks - 组件级字典数据访问接口
 */

/**
 * 字典 Hooks 模块
 *
 * @description 提供组件级别的字典数据访问接口，所有 Hook 内部委托给 DictManager 单例。
 *
 * 包含：
 * - useDict - 基础字典 Hook
 * - useDictReactive - 响应式字典 Hook（带加载状态）
 * - useDictLabel - 字典标签转换 Hook
 * - useDictOptions - 获取字典选项 Hook
 * - useDictTagType - 获取字典 Tag 类型 Hook
 * - 便捷函数：getDictLabel, getDictLabels, preloadDicts 等
 *
 * @example
 * ```ts
 * import { useDict, useDictLabel, getDictLabel } from 'vue-admin-kit';
 *
 * // 响应式获取字典
 * const { sys_status } = useDict('sys_status');
 *
 * // 获取字典标签
 * const label = useDictLabel('sys_status', '1');
 * ```
 *
 * @module shared/hooks/useDict
 */

import { ref, readonly, watch, type Ref } from "vue";
import { getDictManager } from "../utils/DictManager";
import type { DictDataOption } from "../types/dict";

// ============================================================
// 基础 Hooks
// ============================================================

/**
 * 基础字典 Hook
 *
 * @description 获取一个或多个字典数据，返回响应式对象。
 * 会自动加载未缓存的字典
 *
 * @param dictTypes - 字典类型（可变参数）
 * @returns 字典数据对象，key 为字典类型，value 为字典选项数组
 *
 * @example
 * ```ts
 * // 获取单个字典
 * const { sys_status } = useDict('sys_status');
 *
 * // 获取多个字典
 * const { sys_user_sex, sys_normal_disable } = useDict(
 *   'sys_user_sex',
 *   'sys_normal_disable'
 * );
 * ```
 */
export function useDict(
  ...dictTypes: string[]
): Record<string, DictDataOption[]> {
  const manager = getDictManager();
  const result = ref<Record<string, DictDataOption[]>>({});

  // 初始化：优先从缓存获取
  dictTypes.forEach((dictType) => {
    result.value[dictType] = manager.get(dictType) ?? [];
  });

  // 异步加载未缓存的字典
  const loadUncached = async () => {
    const uncached = dictTypes.filter((t) => !manager.has(t));
    if (uncached.length > 0) {
      const loaded = await manager.loadBatch(uncached);
      loaded.forEach((data, dictType) => {
        result.value[dictType] = data;
      });
    }
  };

  loadUncached();

  return result.value;
}

/**
 * 响应式字典 Hook
 *
 * @description 提供完整的字典加载状态管理，包括加载中、已加载、错误状态
 *
 * @param dictTypes - 字典类型（可变参数）
 * @returns 包含 dictData、loading、loaded、errors、reload 的对象
 *
 * @example
 * ```ts
 * const { dictData, loading, loaded, errors, reload } = useDictReactive(
 *   'sys_user_sex',
 *   'sys_status'
 * );
 *
 * // 显示加载状态
 * <el-select v-loading="loading.sys_status">
 *
 * // 重新加载
 * await reload();
 * ```
 */
export function useDictReactive(...dictTypes: string[]) {
  const manager = getDictManager();

  const dictData = ref<Record<string, DictDataOption[]>>({});
  const loading = ref<Record<string, boolean>>({});
  const loaded = ref<Record<string, boolean>>({});
  const errors = ref<Record<string, string | null>>({});

  // 初始化状态
  dictTypes.forEach((dictType) => {
    const cached = manager.get(dictType);
    const hasCache = cached !== null && cached.length > 0;
    dictData.value[dictType] = hasCache ? cached : [];
    loading.value[dictType] = false;
    loaded.value[dictType] = hasCache;
    errors.value[dictType] = null;
  });

  // 加载函数
  const loadDicts = async () => {
    const tasks = dictTypes.map(async (dictType) => {
      if (loaded.value[dictType]) return;

      loading.value[dictType] = true;
      try {
        const data = await manager.load(dictType);
        dictData.value[dictType] = data;
        loaded.value[dictType] = true;
        errors.value[dictType] = null;
      } catch (e) {
        errors.value[dictType] = e instanceof Error ? e.message : "加载失败";
        dictData.value[dictType] = [];
      } finally {
        loading.value[dictType] = false;
      }
    });

    await Promise.allSettled(tasks);
  };

  // 重新加载
  const reload = async () => {
    dictTypes.forEach((dictType) => {
      loaded.value[dictType] = false;
      manager.remove(dictType);
    });
    await loadDicts();
  };

  // 初始加载
  loadDicts();

  return {
    dictData: readonly(dictData),
    loading: readonly(loading),
    loaded: readonly(loaded),
    errors: readonly(errors),
    reload,
  };
}

/**
 * 字典标签转换 Hook
 *
 * @description 将字典值转换为对应的标签文本，支持响应式值
 *
 * @param dictType - 字典类型
 * @param value - 字典值，可以是普通值或响应式 Ref
 * @returns 标签文本（响应式只读 Ref）
 *
 * @example
 * ```ts
 * const label = useDictLabel('sys_status', '1');
 * // label.value => '正常'
 *
 * // 响应式值
 * const status = ref('1');
 * const statusLabel = useDictLabel('sys_status', status);
 * ```
 */
export function useDictLabel(
  dictType: string,
  value: Ref<string | number> | string | number
): Ref<string> {
  const manager = getDictManager();
  const label = ref("");

  const updateLabel = () => {
    const val =
      typeof value === "object" && "value" in value ? value.value : value;
    label.value = manager.getLabel(dictType, val);
  };

  // 确保字典已加载
  const init = async () => {
    if (!manager.has(dictType)) {
      await manager.load(dictType);
    }
    updateLabel();
  };

  init();

  // 监听响应式值变化
  if (typeof value === "object" && "value" in value) {
    watch(value, updateLabel);
  }

  return readonly(label) as Ref<string>;
}

/**
 * 获取字典选项 Hook
 *
 * @description 专门用于表单组件的字典选项获取
 *
 * @param dictType - 字典类型
 * @returns 包含 options、loading、reload 的对象
 *
 * @example
 * ```ts
 * const { options, loading, reload } = useDictOptions('sys_user_sex');
 *
 * <el-select v-loading="loading">
 *   <el-option v-for="opt in options" :key="opt.value" ... />
 * </el-select>
 * ```
 */
export function useDictOptions(dictType: string) {
  const manager = getDictManager();
  const options = ref<DictDataOption[]>([]);
  const loading = ref(false);

  const load = async () => {
    const cached = manager.get(dictType);
    if (cached && cached.length > 0) {
      options.value = cached;
      return;
    }

    loading.value = true;
    try {
      options.value = await manager.load(dictType);
    } finally {
      loading.value = false;
    }
  };

  load();

  return {
    options: readonly(options),
    loading: readonly(loading),
    reload: load,
  };
}

/**
 * 获取字典 Tag 类型 Hook
 *
 * @description 获取字典项对应的 Element Plus Tag 类型
 *
 * @param dictType - 字典类型
 * @param value - 字典值
 * @returns Tag 类型字符串（响应式只读 Ref）
 *
 * @example
 * ```ts
 * const tagType = useDictTagType('sys_status', status);
 * <el-tag :type="tagType">{{ label }}</el-tag>
 * ```
 */
export function useDictTagType(
  dictType: string,
  value: Ref<string | number> | string | number
): Ref<string> {
  const manager = getDictManager();
  const tagType = ref("");

  const updateTagType = () => {
    const val =
      typeof value === "object" && "value" in value ? value.value : value;
    tagType.value = manager.getTagType(dictType, val);
  };

  const init = async () => {
    if (!manager.has(dictType)) {
      await manager.load(dictType);
    }
    updateTagType();
  };

  init();

  if (typeof value === "object" && "value" in value) {
    watch(value, updateTagType);
  }

  return readonly(tagType) as Ref<string>;
}

// ============================================================
// 便捷函数（非响应式，同步）
// ============================================================

/**
 * 获取字典标签（同步）
 *
 * @description 直接从缓存获取字典标签，不会触发加载
 *
 * @param dictType - 字典类型
 * @param value - 字典值
 * @returns 标签文本
 */
export function getDictLabel(dictType: string, value: string | number): string {
  return getDictManager().getLabel(dictType, value);
}

/**
 * 获取多个字典值的标签（同步）
 *
 * @param dictType - 字典类型
 * @param values - 字典值数组或逗号分隔字符串
 * @param separator - 分隔符，默认逗号
 * @returns 连接后的标签字符串
 */
export function getDictLabels(
  dictType: string,
  values: string | string[] | number[],
  separator = ","
): string {
  return getDictManager().getLabels(dictType, values, separator);
}

/**
 * 预加载字典
 *
 * @param dictTypes - 需要预加载的字典类型数组
 */
export async function preloadDicts(dictTypes: string[]): Promise<void> {
  await getDictManager().preload(dictTypes);
}

/**
 * 清除字典缓存
 *
 * @param dictTypes - 要清除的字典类型数组，不传则清除所有
 */
export function clearDictCache(dictTypes?: string[]): void {
  const manager = getDictManager();
  if (dictTypes && dictTypes.length > 0) {
    dictTypes.forEach((t) => manager.remove(t));
  } else {
    manager.clear();
  }
}

/**
 * 检查字典是否已加载
 */
export function isDictLoaded(dictType: string): boolean {
  return getDictManager().has(dictType);
}

/**
 * 批量检查字典是否已加载
 */
export function areDictsLoaded(dictTypes: string[]): boolean {
  const manager = getDictManager();
  return dictTypes.every((t) => manager.has(t));
}
