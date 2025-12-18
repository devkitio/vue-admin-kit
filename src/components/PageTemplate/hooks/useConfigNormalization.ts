import { computed, type Ref } from 'vue';

interface ConfigWithOptions<T, O> {
  config: T;
  options?: O;
}

/**
 * 归一化配置 Hook
 * @description 处理配置项可能是数组（纯配置）或对象（配置+选项）的情况
 *
 * @param rawConfig 原始配置的 Ref
 * @param defaultOptions 默认选项
 * @returns { config, options }
 */
export function useConfigNormalization<T extends any[], O extends Record<string, any>>(
  rawConfig: Ref<T | ConfigWithOptions<T, O> | undefined>,
  defaultOptions: O = {} as O
) {
  const actualConfig = computed(() => {
    const val = rawConfig.value;
    if (!val) return [] as unknown as T;
    if (Array.isArray(val)) return val as T;
    return (val as ConfigWithOptions<T, O>).config || ([] as unknown as T);
  });

  const options = computed(() => {
    const val = rawConfig.value;
    if (!val || Array.isArray(val)) return defaultOptions;
    return (val as ConfigWithOptions<T, O>).options || defaultOptions;
  });

  return {
    actualConfig,
    options
  };
}
