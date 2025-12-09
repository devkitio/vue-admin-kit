/*
 * @Date: 2025-10-23 16:59:32
 * @LastEditTime: 2025-11-04 14:40:19
 * @FilePath: /ruoyi-36000Mng/src/utils/dict.ts
 * @Description: 字典工具类
 */
import { ref, readonly, inject } from "vue";
import { useDictStore } from "../hooks/useDictStore";
import type { DictLoadOptions, DictDataOption } from "../types/dict";
import type { pageDataType } from "../../Table/types";
import { usePageTemplateConfig } from "@/PageTemplate/config";

const withConfigOptions = (options: DictLoadOptions = {}) => {
  const config = usePageTemplateConfig();
  return {
    timeout: options.timeout ?? config.dict.timeout ?? 5000,
    retryCount: options.retryCount ?? config.dict.retryCount ?? 2,
    silent: options.silent,
    context: options.context,
  };
};

export const useDict = (
  ...args: string[]
): { [key: string]: DictDataOption[] } => {
  const res = ref<{
    [key: string]: DictDataOption[];
  }>({});

  const dictStore = useDictStore();

  const pageData = inject<pageDataType | null>("pageData", null);

  // 初始化所有字典为空数组
  args.forEach((dictType) => {
    res.value[dictType] = [];
  });

  // 并发加载字典
  loadDictionaries(args, res, dictStore, pageData || undefined);

  return res.value;
};

/**
 * 响应式字典加载
 */
export const useDictReactive = (...args: string[]) => {
  const dictData = ref<{ [key: string]: DictDataOption[] }>({});
  const loading = ref<{ [key: string]: boolean }>({});
  const loaded = ref<{ [key: string]: boolean }>({});

  const dictStore = useDictStore();
  const pageData = inject<pageDataType | null>("pageData", null);

  // 初始化状态 - 从缓存获取
  args.forEach((dictType) => {
    const cached = dictStore.getDict(dictType);
    const hasCache = Array.isArray(cached) && cached.length > 0;
    dictData.value[dictType] = hasCache ? cached : [];
    loading.value[dictType] = false;
    loaded.value[dictType] = hasCache;
  });

  const loadDictionaries = async () => {
    const loadTasks: Promise<void>[] = [];
    const adapterContext =
      pageData !== null
        ? { ...pageData, params: { ...pageData?.params } }
        : ({ params: {} } as pageDataType);
    const loadOptions: DictLoadOptions = {
      ...withConfigOptions({ context: adapterContext, silent: false }),
    };

    args.forEach((dictType) => {
      // 如果已加载，直接跳过
      if (loaded.value[dictType]) {
        return;
      }

      loading.value[dictType] = true;

      const task = async () => {
        try {
          // 统一委托给 store；store 内部负责并发去重与适配器调用
          const cached = dictStore.getDict(dictType);
          if (cached && cached.length > 0) {
            dictData.value[dictType] = cached;
            loaded.value[dictType] = true;
            return;
          }
          const success = await dictStore.loadDict(dictType, loadOptions);
          dictData.value[dictType] = success
            ? dictStore.getDict(dictType) || []
            : [];
          loaded.value[dictType] = true;
        } finally {
          loading.value[dictType] = false;
        }
      };

      loadTasks.push(task());
    });

    if (loadTasks.length > 0) {
      await Promise.allSettled(loadTasks);
    }
  };

  loadDictionaries();

  return {
    dictData: readonly(dictData),
    loading: readonly(loading),
    loaded: readonly(loaded),
    reload: loadDictionaries,
  };
};

/**
 * 异步获取字典数据
 * 支持缓存优先策略
 */
export const getDictAsync = async (
  dictType: string,
  options: DictLoadOptions = {}
): Promise<DictDataOption[]> => {
  if (!dictType) return [];

  const dictStore = useDictStore();

  // 优先从缓存获取
  const cached = dictStore.getDict(dictType);
  if (cached && cached.length > 0) {
    return cached;
  }

  // 从网络加载
  const success = await dictStore.loadDict(
    dictType,
    withConfigOptions(options)
  );
  if (success) {
    return dictStore.getDict(dictType) || [];
  }

  return [];
};

/**
 * 预加载字典数据
 * 用于提前加载常用字典以提升用户体验
 */
export const preloadDictionaries = async (
  dictTypes: string[],
  options: DictLoadOptions = {}
): Promise<void> => {
  if (dictTypes.length === 0) return;

  const dictStore = useDictStore();

  try {
    await dictStore.loadDicts(dictTypes, {
      ...withConfigOptions({ ...options, silent: true }),
    });
  } catch (error) {
    console.warn("预加载字典失败:", error);
  }
};

/**
 * 检查字典是否已加载
 * 便捷的状态检查函数
 */
export const areDictsLoaded = (dictTypes: string[]): boolean => {
  if (!dictTypes || dictTypes.length === 0) return true;

  const dictStore = useDictStore();
  return dictTypes.every((dictType) => {
    const dict = dictStore.getDict(dictType);
    return dict !== null && dict.length > 0;
  });
};

/**
 * 批量获取字典数据（同步）
 * @param dictTypes 字典类型数组
 * @returns 字典数据映射对象
 */
export const getDictsSync = (
  dictTypes: string[]
): Record<string, DictDataOption[]> => {
  if (!dictTypes || dictTypes.length === 0) return {};

  const dictStore = useDictStore();
  const result: Record<string, DictDataOption[]> = {};

  dictTypes.forEach((dictType) => {
    result[dictType] = dictStore.getDict(dictType) || [];
  });

  return result;
};

/**
 * 获取字典标签值
 * @param dictType 字典类型
 * @param value 字典值
 * @returns 对应的标签，未找到返回原值
 */
export const getDictLabel = (
  dictType: string,
  value: string | number
): string => {
  if (!dictType || value === undefined || value === null)
    return String(value || "");

  const dictStore = useDictStore();
  const dict = dictStore.getDict(dictType);

  if (!dict || dict.length === 0) return String(value);

  const item = dict.find((d) => String(d.value) === String(value));
  return item ? item.label : String(value);
};

/**
 * 获取字典多个值的标签（用于多选）
 * @param dictType 字典类型
 * @param values 字典值数组或逗号分隔的字符串
 * @param separator 返回标签的分隔符，默认逗号
 * @returns 标签字符串
 */
export const getDictLabels = (
  dictType: string,
  values: string | string[] | number[],
  separator: string = ","
): string => {
  if (!dictType || !values) return "";

  const valueArray = Array.isArray(values)
    ? values.map(String)
    : String(values)
        .split(",")
        .map((v) => v.trim());

  if (valueArray.length === 0) return "";

  const labels = valueArray.map((value) => getDictLabel(dictType, value));
  return labels.join(separator);
};

/**
 * 清除指定字典的缓存
 * @param dictTypes 要清除的字典类型数组
 */
export const clearDictCache = (dictTypes: string[]): void => {
  if (!dictTypes || dictTypes.length === 0) return;

  const dictStore = useDictStore();
  dictTypes.forEach((dictType) => {
    dictStore.removeDict(dictType);
  });
};

/**
 * 清除所有字典缓存
 */
export const clearAllDictCache = (): void => {
  const dictStore = useDictStore();
  dictStore.cleanDict();
};

/**
 * 字典加载的内部实现
 * 处理缓存检查和并发加载逻辑
 */
async function loadDictionaries(
  dictTypes: string[],
  res: any,
  dictStore: ReturnType<typeof useDictStore>,
  _pageData?: pageDataType
): Promise<void> {
  if (dictTypes.length === 0) return;

  try {
    const uncachedDictTypes: string[] = [];

    // 检查缓存，分离已缓存和未缓存的字典
    dictTypes.forEach((dictType) => {
      const cachedDict = dictStore.getDict(dictType);
      if (cachedDict && cachedDict.length > 0) {
        res.value[dictType] = cachedDict;
      } else {
        uncachedDictTypes.push(dictType);
      }
    });

    // 如果所有字典都已缓存，直接返回
    if (uncachedDictTypes.length === 0) return;

    const loadOptions: DictLoadOptions = {
      timeout: 5000,
      retryCount: 2,
      silent: false,
      context: _pageData
        ? { ..._pageData, params: { ..._pageData.params } }
        : ({ params: {} } as pageDataType),
    };

    // 并发加载未缓存的字典
    const loadTasks = uncachedDictTypes.map(async (dictType) => {
      try {
        const success = await dictStore.loadDict(dictType, loadOptions);
        res.value[dictType] = success ? dictStore.getDict(dictType) || [] : [];
      } catch (error) {
        console.warn(`字典 ${dictType} 加载失败:`, error);
        res.value[dictType] = [];
      }
    });

    await Promise.allSettled(loadTasks);
  } catch (error) {
    console.warn("字典加载失败:", error);
    // 确保所有字典都有值，即使是空数组
    dictTypes.forEach((dictType) => {
      if (!res.value[dictType]) {
        res.value[dictType] = [];
      }
    });
  }
}

export { useDictStore } from "../hooks/useDictStore";

// 导出类型
export type { DictLoadOptions, DictLoadResult } from "../types/dict";
