/**
 * @file 配置归一化 Hook
 * @description 处理配置项可能是数组（纯配置）或对象（配置+选项）的情况
 * @module PageTemplate/hooks/useConfigNormalization
 */

import { computed, type Ref } from "vue";

/**
 * 带选项的配置对象
 * @template T - 配置数组类型
 * @template O - 选项对象类型
 */
interface ConfigWithOptions<T, O> {
  config: T; // 配置数组
  options?: O; // 可选的选项对象
}

/**
 * 归一化配置 Hook
 *
 * @description 处理配置项可能是数组（纯配置）或对象（配置+选项）的情况，
 * 统一返回 config 和 options 两个计算属性
 *
 * @template T - 配置数组类型，必须是数组
 * @template O - 选项对象类型，必须是 Record
 * @param rawConfig - 原始配置的 Ref，可以是数组或 ConfigWithOptions 对象
 * @param defaultOptions - 默认选项，当配置中没有 options 时使用
 * @returns 返回 { actualConfig, options } 两个计算属性
 *
 * @example
 * ```ts
 * // 数组形式的配置
 * const rawConfig = ref([{ prop: 'name', type: 'input' }]);
 * const { actualConfig, options } = useConfigNormalization(rawConfig, { labelWidth: '100px' });
 * // actualConfig.value = [{ prop: 'name', type: 'input' }]
 * // options.value = { labelWidth: '100px' }
 *
 * // 对象形式的配置
 * const rawConfig = ref({
 *   config: [{ prop: 'name', type: 'input' }],
 *   options: { labelWidth: '120px' }
 * });
 * const { actualConfig, options } = useConfigNormalization(rawConfig, { labelWidth: '100px' });
 * // actualConfig.value = [{ prop: 'name', type: 'input' }]
 * // options.value = { labelWidth: '120px' }
 * ```
 */
export function useConfigNormalization<
  T extends any[],
  O extends Record<string, any>
>(
  rawConfig: Ref<T | ConfigWithOptions<T, O> | undefined>,
  defaultOptions: O = {} as O
) {
  /**
   * 实际配置数组
   * @description 从原始配置中提取配置数组
   */
  const actualConfig = computed(() => {
    const val = rawConfig.value;
    if (!val) return [] as unknown as T;
    if (Array.isArray(val)) return val as T;
    return (val as ConfigWithOptions<T, O>).config || ([] as unknown as T);
  });

  /**
   * 配置选项
   * @description 从原始配置中提取选项，或使用默认选项
   */
  const options = computed(() => {
    const val = rawConfig.value;
    if (!val || Array.isArray(val)) return defaultOptions;
    return (val as ConfigWithOptions<T, O>).options || defaultOptions;
  });

  return {
    actualConfig, // 实际配置数组
    options, // 配置选项
  };
}
