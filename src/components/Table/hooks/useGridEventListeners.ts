/**
 * @file 表格事件监听器处理
 * @description 管理 vxe-grid 的事件监听和转发
 * @module Table/hooks/useGridEventListeners
 */

import { computed, type ComputedRef, type Ref } from "vue";
import type { pageDataType } from "@/types";

/**
 * 判断是否为事件监听器的 key
 *
 * @description 检查属性名是否符合 Vue 事件监听器命名规范（on + 大写字母开头）
 * 排除 Vue 内部使用的 onUpdate: 和 onVnode 前缀
 *
 * @param key - 属性名
 * @returns 是事件监听器返回 true
 */
const isEventListenerKey = (key: string): boolean =>
  key.startsWith("on") &&
  key.length > 2 &&
  key[2] === key[2].toUpperCase() &&
  !key.startsWith("onUpdate:") &&
  !key.startsWith("onVnode");

/**
 * 将 Vue 事件名转换为 vxe-grid 事件名
 *
 * @description 将驼峰命名的 Vue 事件名转换为 kebab-case 格式
 *
 * @param key - Vue 事件名，如 'onCellClick'
 * @returns vxe-grid 事件名，如 'cell-click'
 *
 * @example
 * ```ts
 * toGridEventName('onCellClick'); // 'cell-click'
 * toGridEventName('onCheckboxChange'); // 'checkbox-change'
 * ```
 */
const toGridEventName = (key: string): string =>
  key
    .slice(2)
    .replace(/\B([A-Z])/g, "-$1")
    .toLowerCase();

/**
 * 触发父组件通过 @xxx 传入的监听函数
 *
 * @description 支持单个函数或函数数组形式的监听器
 *
 * @param listener - 监听函数或监听函数数组
 * @param args - 传递给监听函数的参数
 */
const callListener = (listener: unknown, args: unknown[]): void => {
  if (typeof listener === "function") {
    listener(...args);
    return;
  }

  if (Array.isArray(listener)) {
    listener.forEach((fn) => {
      if (typeof fn === "function") {
        fn(...args);
      }
    });
  }
};

/**
 * 合并两个事件处理器
 *
 * @description 创建一个新函数，依次调用 additional 和 base 处理器
 *
 * @param base - 基础事件处理器
 * @param additional - 附加事件处理器（先执行）
 * @returns 合并后的事件处理器
 */
const mergeEventHandlers = (
  base: (...args: any[]) => void,
  additional: (...args: any[]) => void
): ((...args: any[]) => void) => {
  return (...args: any[]) => {
    additional(...args);
    base(...args);
  };
};

/**
 * 表格事件监听器 Hook
 *
 * @description 管理 vxe-grid 的事件监听，包括：
 * - 收集父组件传入的事件监听器并转发
 * - 注入内部事件拦截器（如复选框变化）
 * - 自动处理排序和筛选事件，更新 pageData.params
 *
 * @param attrs - 组件 attrs，包含父组件传入的事件监听器
 * @param pageData - 页面数据对象
 * @param eventInterceptors - 内部事件拦截器映射
 * @param getData - 数据刷新函数
 * @param columns - 可选的列配置引用
 * @returns 返回 gridEventListeners 计算属性
 *
 * @example
 * ```ts
 * const { gridEventListeners } = useGridEventListeners(
 *   attrs,
 *   pageData,
 *   {
 *     'checkbox-change': () => handleCheckboxChange(),
 *     'checkbox-all': () => handleCheckboxChange()
 *   },
 *   getData,
 *   finalColumns
 * );
 * ```
 */
export function useGridEventListeners(
  attrs: Record<string, any>,
  pageData: pageDataType,
  eventInterceptors: Record<string, (...args: any[]) => void>,
  getData: () => void,
  columns?: Ref<any[]>
) {
  // 获取表格列配置
  const tableColumns = computed(() => {
    if (columns?.value) {
      return columns.value;
    }
    return Array.isArray(pageData.tableOptions?.columns)
      ? pageData.tableOptions.columns
      : [];
  });

  // 分析列配置,提取筛选和排序信息
  const columnAnalysis = computed(() => {
    const columns = tableColumns.value;
    let hasFilter = false;
    let hasSort = false;
    const filterFields: string[] = [];

    columns.forEach((col: any) => {
      if (!col) return;
      const { filters, filtersDictType, field, sortable } = col;

      if ((Array.isArray(filters) && filters.length) || filtersDictType) {
        hasFilter = true;
        if (field) filterFields.push(field);
      }

      if (sortable) {
        hasSort = true;
      }
    });

    return { hasFilter, hasSort, filterFields };
  });

  // 基础事件监听器(来自父组件的 attrs 和内部拦截器)
  const baseEventListeners = computed(() => {
    const listeners: Record<string, (...args: any[]) => void> = {};

    // 收集父组件传入的事件监听器
    Object.entries(attrs).forEach(([key, listener]) => {
      if (!isEventListenerKey(key)) return;
      const eventName = toGridEventName(key);
      listeners[eventName] = (...args: any[]) => {
        eventInterceptors[eventName]?.(...args);
        callListener(listener, args);
      };
    });

    // 补充未在 attrs 中的拦截器
    Object.entries(eventInterceptors).forEach(([eventName, handler]) => {
      if (!listeners[eventName]) {
        listeners[eventName] = (...args: any[]) => handler(...args);
      }
    });

    return listeners;
  });

  // 内置功能事件处理器(排序、筛选)
  const builtInEventHandlers = computed(() => {
    const { hasSort, hasFilter, filterFields } = columnAnalysis.value;
    const handlers: Record<string, (...args: any[]) => void> = {};

    // 排序事件
    if (hasSort) {
      handlers["sort-change"] = ({ field, order }) => {
        if (pageData.params) {
          pageData.params.orderByColumn = field;
          pageData.params.isAsc = order;
        }
        getData();
      };
    }

    // 筛选事件
    if (hasFilter) {
      handlers["filter-change"] = ({ filterList = [] }) => {
        const activeFilters = new Set(
          filterList
            .filter(
              (f: any) =>
                f.field && Array.isArray(f.values) && f.values.length > 0
            )
            .map((f: any) => f.field)
        );

        // 清理不在激活列表中的筛选字段
        if (pageData.params) {
          filterFields.forEach((field) => {
            if (!activeFilters.has(field)) {
              delete pageData.params![field];
            }
          });

          // 设置新的筛选值
          filterList.forEach(({ field, values = [] }: any) => {
            if (field && values.length > 0) {
              pageData.params![field] =
                values.length === 1 ? values[0] : values.join(",");
            }
          });

          pageData.params.pageNum = 1;
        }
        getData();
      };
    }

    return handlers;
  });

  // 动态收集并注册所有 vxe-grid 事件监听，并原样向外转发
  const gridEventListeners = computed(() => {
    const listeners = { ...baseEventListeners.value };

    // 合并内置事件处理器
    Object.entries(builtInEventHandlers.value).forEach(
      ([eventName, handler]) => {
        const existingListener = listeners[eventName];
        listeners[eventName] = existingListener
          ? mergeEventHandlers(existingListener, handler)
          : handler;
      }
    );

    return listeners;
  });

  return {
    gridEventListeners,
  };
}

/**
 * 使用 Grid 属性（过滤掉事件监听器）
 *
 * @description 从 attrs 中过滤掉事件监听器，只保留普通属性。
 * 用于将非事件属性透传给 vxe-grid
 *
 * @param attrs - 组件 attrs 对象
 * @returns 过滤后的属性计算属性
 *
 * @example
 * ```typescript
 * const gridAttrs = useGridAttrs(attrs);
 *
 * // 在模板中使用
 * <vxe-grid v-bind="gridAttrs" />
 * ```
 */
export function useGridAttrs(
  attrs: Record<string, any>
): ComputedRef<Record<string, unknown>> {
  return computed(() => {
    const result: Record<string, unknown> = {};
    Object.entries(attrs).forEach(([key, value]) => {
      if (!isEventListenerKey(key)) {
        result[key] = value;
      }
    });
    return result;
  });
}
