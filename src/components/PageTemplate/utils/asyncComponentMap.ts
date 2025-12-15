/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/utils/asyncComponentMap.ts
 * @Description: 异步组件映射 - 支持懒加载
 */
import {
  defineAsyncComponent,
  type Component,
  type AsyncComponentLoader,
} from "vue";

/**
 * 异步组件加载器映射
 *
 * @description 使用动态 import() 实现代码分割，
 * 按需加载表单组件以优化首屏加载性能
 *
 * @example
 * ```ts
 * // 获取加载器
 * const loader = asyncComponentLoaders.input;
 *
 * // 手动加载
 * const InputComponent = await loader();
 * ```
 */
export const asyncComponentLoaders = {
  input: () => import("../components/formControls/Input.vue"),
  textarea: () => import("../components/formControls/Textarea.vue"),
  number: () => import("../components/formControls/Number.vue"),
  select: () => import("../components/formControls/Select.vue"),
  date: () => import("../components/formControls/Date.vue"),
  time: () => import("../components/formControls/Time.vue"),
  radio: () => import("../components/formControls/Radio.vue"),
  upload: () => import("../components/formControls/UploadCard.vue"),
  uploadCard: () => import("../components/formControls/UploadCard.vue"),
  editor: () => import("../components/formControls/WangeEitor.vue"),
  line: () => import("../components/formControls/Line.vue"),
  addableInputGroup: () =>
    import("../components/formControls/AddableInputGroup.vue"),
  inputGroup: () => import("../components/formControls/InputGroup.vue"),
  selectChange: () => import("../components/formControls/SelectChange.vue"),
} as const;

/**
 * 异步组件类型
 */
export type AsyncComponentType = keyof typeof asyncComponentLoaders;

/**
 * 异步组件配置选项
 */
export interface AsyncComponentOptions {
  /** 加载中显示的组件 */
  loadingComponent?: Component;
  /** 加载失败显示的组件 */
  errorComponent?: Component;
  /** 显示加载组件前的延迟时间（毫秒） */
  delay?: number;
  /** 超时时间（毫秒），超时后显示错误组件 */
  timeout?: number;
  /** 是否挂起（用于 Suspense） */
  suspensible?: boolean;
  /** 加载失败时的回调 */
  onError?: (
    error: Error,
    retry: () => void,
    fail: () => void,
    attempts: number
  ) => void;
}

/**
 * 已创建的异步组件缓存
 */
const asyncComponentCache = new Map<string, Component>();

/**
 * 创建异步组件
 * @param type 组件类型
 * @param options 异步组件配置
 * @returns 异步组件
 */
export function createAsyncComponent(
  type: AsyncComponentType,
  options: AsyncComponentOptions = {}
): Component {
  const cacheKey = `${type}_${JSON.stringify(options)}`;

  if (asyncComponentCache.has(cacheKey)) {
    return asyncComponentCache.get(cacheKey)!;
  }

  const loader = asyncComponentLoaders[type];
  if (!loader) {
    console.warn(`[asyncComponentMap] Unknown component type: ${type}`);
    return asyncComponentLoaders.input as unknown as Component;
  }

  const asyncComponent = defineAsyncComponent({
    loader: loader as AsyncComponentLoader,
    delay: options.delay ?? 200,
    timeout: options.timeout,
    loadingComponent: options.loadingComponent,
    errorComponent: options.errorComponent,
    suspensible: options.suspensible ?? true,
    onError: options.onError,
  });

  asyncComponentCache.set(cacheKey, asyncComponent);
  return asyncComponent;
}

/**
 * 根据类型获取异步组件
 * @param type 组件类型
 * @param options 可选的异步组件配置
 * @returns 异步组件
 */
export function getAsyncComponent(
  type: string,
  options?: AsyncComponentOptions
): Component {
  const componentType = type as AsyncComponentType;
  if (!(componentType in asyncComponentLoaders)) {
    return createAsyncComponent("input", options);
  }
  return createAsyncComponent(componentType, options);
}

/**
 * 预加载指定组件
 * @param types 要预加载的组件类型数组
 */
export async function preloadComponents(
  types: AsyncComponentType[]
): Promise<void> {
  const loaders = types
    .filter((type) => type in asyncComponentLoaders)
    .map((type) => asyncComponentLoaders[type]());

  await Promise.all(loaders);
}

/**
 * 预加载所有组件
 */
export async function preloadAllComponents(): Promise<void> {
  const allTypes = Object.keys(asyncComponentLoaders) as AsyncComponentType[];
  await preloadComponents(allTypes);
}

/**
 * 清除异步组件缓存
 */
export function clearAsyncComponentCache(): void {
  asyncComponentCache.clear();
}
