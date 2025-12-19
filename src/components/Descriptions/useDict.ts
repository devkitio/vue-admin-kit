import {
  ref,
  shallowRef,
  reactive,
  computed,
  watch,
  type ComputedRef,
} from "vue";
import { useDictReactive } from "@/shared/hooks/useDict";
import type { DictDataOption } from "@/types/dict";
import type {
  DescriptionItemConfig,
  DescriptionSectionConfig,
  DictStateRefs,
  DictDataRecord,
  DictFlagRecord,
} from "./types";

/** useDescriptionDict 返回类型 */
export interface UseDescriptionDictReturn {
  mergedDictData: ComputedRef<Record<string, readonly DictDataOption[]>>;
  isLoadingDict: (dictType: string) => boolean;
  resolveDictKey: (item: DescriptionItemConfig) => string | undefined;
}

/** 字典管理 Hook */
export function useDescriptionDict(
  config: () => DescriptionSectionConfig[]
): UseDescriptionDictReturn {
  // 使用 reactive 保持响应性
  const customOptions = reactive<Record<string, readonly DictDataOption[]>>({});

  // 字典懒加载默认值
  const fallbackDictState = {
    dictData: ref<DictDataRecord>({}),
    loaded: ref<DictFlagRecord>({}),
    loading: ref<DictFlagRecord>({}),
  };

  const dictState = shallowRef<DictStateRefs>(fallbackDictState);
  let dictSignature = "";

  // 解析字典标识
  const resolveDictKey = (item: DescriptionItemConfig) =>
    item.dictType ?? (item.options ? item.value : undefined);

  // 同步自定义字典
  const syncCustomOptions = (
    optionsMap: Record<string, readonly DictDataOption[]>
  ) => {
    Object.keys(customOptions).forEach((key) => {
      if (!(key in optionsMap)) {
        delete customOptions[key];
      }
    });

    Object.entries(optionsMap).forEach(([key, value]) => {
      customOptions[key] = value;
    });
  };

  // 初始化远程字典
  const initDicts = (types: string[]) => {
    const uniqueTypes = Array.from(new Set(types));
    const signature = uniqueTypes.sort().join("|");

    if (!signature) {
      if (dictSignature) {
        dictState.value = fallbackDictState;
        dictSignature = "";
      }
      return;
    }

    if (signature === dictSignature) {
      return;
    }

    const state = useDictReactive(...uniqueTypes);
    dictState.value = {
      dictData: state.dictData,
      loaded: state.loaded,
      loading: state.loading,
    };
    dictSignature = signature;
  };

  // 监听配置变化刷新字典
  watch(
    config,
    (sections: DescriptionSectionConfig[]) => {
      const dictTypes: string[] = [];
      const optionsMap: Record<string, readonly DictDataOption[]> = {};
      const sectionList = Array.isArray(sections) ? sections : [];

      sectionList.forEach((section) => {
        section.children.forEach((item) => {
          const dictKey = resolveDictKey(item);
          if (item.options && dictKey) {
            optionsMap[dictKey] = item.options;
          }

          if (item.dictType && !item.options) {
            dictTypes.push(item.dictType);
          }
        });
      });

      syncCustomOptions(optionsMap);
      initDicts(dictTypes);
    },
    { immediate: true, deep: true }
  );

  // 合并远程与自定义字典
  const mergedDictData = computed(() => ({
    ...dictState.value.dictData.value,
    ...customOptions,
  }));

  // 判断字典加载状态
  const isLoadingDict = (dictType: string) => {
    const loadingMap = dictState.value.loading.value || {};
    const loadedMap = dictState.value.loaded.value || {};
    return loadingMap[dictType] && !loadedMap[dictType];
  };

  return {
    mergedDictData,
    isLoadingDict,
    resolveDictKey,
  };
}
