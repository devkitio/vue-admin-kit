/*
 * @Date: 2025-11-26
 * @Description: 统一字典 Hook - 提供组件级别的字典访问接口
 */
import { ref, readonly, onUnmounted, watch, type Ref } from "vue";
import { getDictManager } from "../utils/DictManager";
import type { DictDataOption } from "../types/dict";

/**
 * useDict - 基础字典 Hook
 * 用于获取一个或多个字典数据
 *
 * @param dictTypes - 字典类型数组
 * @returns 字典数据对象（响应式）
 *
 * @example
 * ```ts
 * const { sys_user_sex, sys_normal_disable } = useDict('sys_user_sex', 'sys_normal_disable');
 * ```
 */
export function useDict(
  ...dictTypes: string[]
): Record<string, DictDataOption[]> {
  const manager = getDictManager();
  const result = ref<Record<string, DictDataOption[]>>({});

  // 初始化
  dictTypes.forEach((dictType) => {
    const cached = manager.get(dictType);
    result.value[dictType] = cached ?? [];
  });

  // 加载未缓存的字典
  const loadDicts = async () => {
    const uncached = dictTypes.filter((t) => !manager.has(t));
    if (uncached.length > 0) {
      const loaded = await manager.loadBatch(uncached);
      loaded.forEach((data, dictType) => {
        result.value[dictType] = data;
      });
    }
  };

  loadDicts();

  return result.value;
}

/**
 * useDictReactive - 响应式字典 Hook
 * 提供加载状态和错误状态
 *
 * @param dictTypes - 字典类型数组
 * @returns 包含字典数据、加载状态、错误状态的对象
 *
 * @example
 * ```ts
 * const { dictData, loading, loaded, reload } = useDictReactive('sys_user_sex');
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
    const loadTasks = dictTypes.map(async (dictType) => {
      // 已加载则跳过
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

    await Promise.allSettled(loadTasks);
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
 * useDictLabel - 字典标签转换 Hook
 * 用于将字典值转换为标签
 *
 * @param dictType - 字典类型
 * @param value - 字典值（可以是响应式的）
 * @returns 标签文本（响应式）
 *
 * @example
 * ```ts
 * const status = ref('1');
 * const statusLabel = useDictLabel('sys_normal_disable', status);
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

  // 如果 value 是响应式的，监听变化
  if (typeof value === "object" && "value" in value) {
    watch(value, updateLabel);
  }

  return readonly(label) as Ref<string>;
}

/**
 * useDictOptions - 获取字典选项 Hook
 * 用于表单组件的 options
 *
 * @param dictType - 字典类型
 * @returns 包含选项数据和加载状态的对象
 *
 * @example
 * ```ts
 * const { options, loading } = useDictOptions('sys_user_sex');
 * // <el-select>
 * //   <el-option v-for="opt in options" :key="opt.value" :label="opt.label" :value="opt.value" />
 * // </el-select>
 * ```
 */
export function useDictOptions(dictType: string) {
  const manager = getDictManager();
  const options = ref<DictDataOption[]>([]);
  const loading = ref(false);

  const load = async () => {
    // 先检查缓存
    const cached = manager.get(dictType);
    if (cached && cached.length > 0) {
      options.value = cached;
      return;
    }

    loading.value = true;
    try {
      const data = await manager.load(dictType);
      options.value = data;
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
 * useDictTagType - 获取字典 Tag 类型
 *
 * @param dictType - 字典类型
 * @param value - 字典值
 * @returns Tag 类型字符串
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

// ==================== 便捷函数导出 ====================

/**
 * 获取字典标签（非响应式）
 */
export function getDictLabel(dictType: string, value: string | number): string {
  return getDictManager().getLabel(dictType, value);
}

/**
 * 获取多个字典值的标签（非响应式）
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
 */
export async function preloadDicts(dictTypes: string[]): Promise<void> {
  await getDictManager().preload(dictTypes);
}

/**
 * 清除字典缓存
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
