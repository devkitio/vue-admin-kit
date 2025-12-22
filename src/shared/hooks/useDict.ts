/**
 * @file 字典 Hooks
 * @description 组件级字典数据访问接口
 * @module shared/hooks/useDict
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
import type { DictDataOption } from "@/types";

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

  // 初始化：优先从缓存获取已有数据
  dictTypes.forEach((dictType) => {
    result.value[dictType] = manager.get(dictType) ?? [];
  });

  // 异步加载未缓存的字典
  const loadUncached = async () => {
    // 筛选未缓存的类型
    const uncached = dictTypes.filter((t) => !manager.has(t));
    if (uncached.length > 0) {
      // 批量加载并更新结果
      const loaded = await manager.loadBatch(uncached);
      loaded.forEach((data, dictType) => {
        result.value[dictType] = data;
      });
    }
  };

  // 触发异步加载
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

  // 响应式状态
  const dictData = ref<Record<string, DictDataOption[]>>({});
  const loading = ref<Record<string, boolean>>({});
  const loaded = ref<Record<string, boolean>>({});
  const errors = ref<Record<string, string | null>>({});

  // 初始化各字典的状态
  dictTypes.forEach((dictType) => {
    const cached = manager.get(dictType);
    const hasCache = cached !== null && cached.length > 0;
    // 有缓存则直接使用
    dictData.value[dictType] = hasCache ? cached : [];
    loading.value[dictType] = false;
    loaded.value[dictType] = hasCache;
    errors.value[dictType] = null;
  });

  // 加载字典数据
  const loadDicts = async () => {
    // 并行加载所有未加载的字典
    const tasks = dictTypes.map(async (dictType) => {
      // 已加载则跳过
      if (loaded.value[dictType]) return;

      // 标记加载中
      loading.value[dictType] = true;
      try {
        // 从管理器加载
        const data = await manager.load(dictType);
        dictData.value[dictType] = data;
        loaded.value[dictType] = true;
        errors.value[dictType] = null;
      } catch (e) {
        // 记录错误信息
        errors.value[dictType] = e instanceof Error ? e.message : "加载失败";
        dictData.value[dictType] = [];
      } finally {
        loading.value[dictType] = false;
      }
    });

    // 等待所有任务完成
    await Promise.allSettled(tasks);
  };

  // 重新加载所有字典
  const reload = async () => {
    // 重置状态并清除缓存
    dictTypes.forEach((dictType) => {
      loaded.value[dictType] = false;
      manager.remove(dictType);
    });
    await loadDicts();
  };

  // 触发初始加载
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

  // 更新标签值
  const updateLabel = () => {
    // 解包 Ref 或直接使用原始值
    const val =
      typeof value === "object" && "value" in value ? value.value : value;
    label.value = manager.getLabel(dictType, val);
  };

  // 初始化：确保字典已加载
  const init = async () => {
    // 未缓存则先加载
    if (!manager.has(dictType)) {
      await manager.load(dictType);
    }
    updateLabel();
  };

  init();

  // 响应式值变化时自动更新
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

  // 加载字典选项
  const load = async () => {
    // 优先使用缓存
    const cached = manager.get(dictType);
    if (cached && cached.length > 0) {
      options.value = cached;
      return;
    }

    // 无缓存则异步加载
    loading.value = true;
    try {
      options.value = await manager.load(dictType);
    } finally {
      loading.value = false;
    }
  };

  // 触发初始加载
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

  // 更新 Tag 类型
  const updateTagType = () => {
    // 解包 Ref 或直接使用原始值
    const val =
      typeof value === "object" && "value" in value ? value.value : value;
    tagType.value = manager.getTagType(dictType, val);
  };

  // 初始化：确保字典已加载
  const init = async () => {
    if (!manager.has(dictType)) {
      await manager.load(dictType);
    }
    updateTagType();
  };

  init();

  // 响应式值变化时自动更新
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
 * @description 直接从缓存获取字典标签，不会触发加载。
 * 如果字典未加载，返回原始值的字符串形式
 *
 * @param dictType - 字典类型
 * @param value - 字典值
 * @returns 标签文本
 *
 * @example
 * ```typescript
 * // 确保字典已加载后使用
 * const label = getDictLabel('sys_status', '1'); // '正常'
 *
 * // 在表格格式化中使用
 * const columns = [{
 *   field: 'status',
 *   formatter: ({ cellValue }) => getDictLabel('sys_status', cellValue)
 * }];
 * ```
 */
export function getDictLabel(dictType: string, value: string | number): string {
  return getDictManager().getLabel(dictType, value);
}

/**
 * 获取多个字典值的标签（同步）
 *
 * @description 将多个字典值转换为对应的标签并连接
 *
 * @param dictType - 字典类型
 * @param values - 字典值数组或逗号分隔字符串
 * @param separator - 分隔符，默认逗号
 * @returns 连接后的标签字符串
 *
 * @example
 * ```typescript
 * // 数组形式
 * getDictLabels('sys_status', ['1', '2']); // '正常,停用'
 *
 * // 字符串形式
 * getDictLabels('sys_status', '1,2'); // '正常,停用'
 *
 * // 自定义分隔符
 * getDictLabels('sys_status', ['1', '2'], ' / '); // '正常 / 停用'
 * ```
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
 * @description 静默预加载指定的字典数据到缓存，不显示加载状态和错误提示。
 * 适合在应用启动或页面加载时预先加载常用字典
 *
 * @param dictTypes - 需要预加载的字典类型数组
 *
 * @example
 * ```typescript
 * // 在 App.vue 或路由守卫中预加载
 * await preloadDicts(['sys_status', 'sys_user_sex', 'sys_normal_disable']);
 *
 * // 在 setupPageTemplate 中配置常用字典
 * setupPageTemplate({
 *   dict: {
 *     commonTypes: ['sys_status', 'sys_user_sex']
 *   }
 * });
 * ```
 */
export async function preloadDicts(dictTypes: string[]): Promise<void> {
  await getDictManager().preload(dictTypes);
}

/**
 * 清除字典缓存
 *
 * @description 清除指定或所有字典的缓存数据，下次使用时会重新加载
 *
 * @param dictTypes - 要清除的字典类型数组，不传则清除所有
 *
 * @example
 * ```typescript
 * // 清除指定字典
 * clearDictCache(['sys_status']);
 *
 * // 清除所有字典
 * clearDictCache();
 *
 * // 在字典数据更新后清除缓存
 * await api.updateDictData(data);
 * clearDictCache(['sys_status']);
 * ```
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
 *
 * @description 检查指定字典是否已缓存且数据不为空
 *
 * @param dictType - 字典类型
 * @returns 已加载返回 true
 *
 * @example
 * ```typescript
 * if (!isDictLoaded('sys_status')) {
 *   await preloadDicts(['sys_status']);
 * }
 * ```
 */
export function isDictLoaded(dictType: string): boolean {
  return getDictManager().has(dictType);
}

/**
 * 批量检查字典是否已加载
 *
 * @description 检查多个字典是否都已加载
 *
 * @param dictTypes - 字典类型数组
 * @returns 全部已加载返回 true
 *
 * @example
 * ```typescript
 * const allLoaded = areDictsLoaded(['sys_status', 'sys_user_sex']);
 * if (!allLoaded) {
 *   // 等待加载完成
 * }
 * ```
 */
export function areDictsLoaded(dictTypes: string[]): boolean {
  const manager = getDictManager();
  return dictTypes.every((t) => manager.has(t));
}
