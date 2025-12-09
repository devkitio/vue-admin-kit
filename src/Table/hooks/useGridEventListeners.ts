/*
 * @Date: 2025-11-06 16:30:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/Table/hooks/useGridEventListeners.ts
 * @Description: 表格事件监听器处理
 */

import { computed, type ComputedRef, type Ref } from "vue";
import type { pageDataType } from "../types";

/**
 * 判断是否为事件监听器的 key
 */
const isEventListenerKey = (key: string): boolean =>
  key.startsWith("on") &&
  key.length > 2 &&
  key[2] === key[2].toUpperCase() &&
  !key.startsWith("onUpdate:") &&
  !key.startsWith("onVnode");

/**
 * 将 Vue 事件名转换为 vxe-grid 事件名
 * 例如: onCellClick -> cell-click
 */
const toGridEventName = (key: string): string =>
  key
    .slice(2)
    .replace(/\B([A-Z])/g, "-$1")
    .toLowerCase();

/**
 * 触发父组件通过 @xxx 传入的监听函数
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
 * 使用 Grid 事件监听器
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
 * 使用 Grid 属性(过滤掉事件监听器)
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
