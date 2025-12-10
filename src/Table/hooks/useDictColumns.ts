/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-09 16:59:15
 * @FilePath: /ruoyi/PageTemplate/src/Table/hooks/useDictColumns.ts
 * @Description: 基于字典配置的表格列渲染与过滤增强
 */
import { computed, h, ref, watch } from "vue";
import { DictHelper } from "@/PageTemplate";
import type { ColumnConfigItem } from "@/PageTemplate/types/index";
import type { pageDataType } from "../types";
import { preloadDicts, useDictReactive } from "@/shared/hooks/useDict";
import type { DictDataOption } from "@/shared/types/dict";
import { useDictStore } from "@/shared/hooks/useDictStore";

/**
 * 字典列增强 Hook
 *
 * @description 自动处理表格中配置了 dictType 或 filtersDictType 的列：
 * - 为字典列自动注入 DictHelper 渲染器，将字典值转换为标签显示
 * - 为筛选列自动生成筛选选项，支持表头筛选功能
 * - 响应式监听字典数据变化，自动更新渲染
 *
 * @param pageData - 页面数据对象，包含 tableOptions.columns 或 columnsConfig
 * @returns 返回处理后的列配置
 *
 * @example
 * ```ts
 * // 在 Table 组件中使用
 * const { processedColumns } = useDictColumns(pageData);
 *
 * // 列配置示例
 * const columns = [
 *   {
 *     field: 'status',
 *     title: '状态',
 *     dictType: 'sys_normal_disable', // 自动渲染为字典标签
 *     filtersDictType: 'sys_normal_disable' // 自动生成筛选选项
 *   }
 * ];
 * ```
 */
export function useDictColumns(pageData: pageDataType) {
  // 渲染器缓存
  type CellRenderer = (arg: { row: any }) => any;
  const dictComponentCache = new Map<string, CellRenderer>();

  // 统一获取列配置源（优先取 tableOptions.columns，支持动态列；兜底 columnsConfig）
  const rawColumns = computed<ColumnConfigItem[]>(() => {
    const dynamicCols = pageData.tableOptions?.columns;
    if (Array.isArray(dynamicCols) && dynamicCols.length > 0) {
      return dynamicCols as ColumnConfigItem[];
    }
    return (pageData.columnsConfig as ColumnConfigItem[]) || [];
  });

  // 收集所需字典类型（响应式）
  const uniqueDictTypes = computed<string[]>(() => {
    const cols = rawColumns.value;
    const set = new Set<string>();
    cols.forEach((col) => {
      if (!col || typeof col !== "object") return;
      if (col.dictType) set.add(String(col.dictType));
      if (col.filtersDictType) set.add(String(col.filtersDictType));
    });
    return Array.from(set);
  });

  // 预加载字典
  const loadedSnapshot = new Set<string>();
  const dictRefreshTick = ref(0); // 异步加载完成后触发重算
  const ensureDictsLoaded = async (types: string[]) => {
    const needLoad = types.filter((t) => !loadedSnapshot.has(t));
    if (needLoad.length === 0) return;
    await preloadDicts(needLoad);
    needLoad.forEach((t) => loadedSnapshot.add(t));
    // 触发刷新
    dictRefreshTick.value++;
  };
  // 首次与变化时加载
  watch(
    uniqueDictTypes,
    (types) => {
      ensureDictsLoaded(types);
    },
    { immediate: true }
  );

  // 基于当前列建立响应式字典数据源（触发重算用）
  const initialTypes = uniqueDictTypes.value;
  const { dictData } = useDictReactive(...initialTypes);
  const dictDataMap = computed<Record<string, DictDataOption[]>>(() => {
    // 仅作依赖锚点
    const raw = (
      dictData as unknown as { value: Record<string, DictDataOption[]> }
    ).value;
    return raw || {};
  });

  // 缓存 key
  const getDictCacheKey = (column: ColumnConfigItem) =>
    `${column.field}-${column.dictType}-${column.displayType || "text"}`;

  // 创建并缓存字典渲染函数
  const createCachedDictRenderer = (column: ColumnConfigItem): CellRenderer => {
    const cacheKey = getDictCacheKey(column);
    if (!dictComponentCache.has(cacheKey)) {
      const renderer: CellRenderer = ({ row }) =>
        h(DictHelper, {
          dictType: column.dictType,
          value: row?.[column.field!],
          displayType: (column.displayType as any) || "text",
        });
      dictComponentCache.set(cacheKey, renderer);
    }
    return dictComponentCache.get(cacheKey)!;
  };

  // 构建筛选项（随字典变化）
  const dictStore = useDictStore();
  const buildFilterOptionsFromDict = (
    dictType: string
  ): { label: string; value: string | number }[] => {
    // 优先响应式数据
    const reactiveList = dictDataMap.value?.[dictType];
    const list =
      reactiveList && reactiveList.length > 0
        ? reactiveList
        : dictStore.getDict(dictType) || [];
    return list.map((d) => ({ label: d.label, value: d.value }));
  };

  // 增强单列（渲染/筛选）
  const enhanceColumn = (column: ColumnConfigItem): ColumnConfigItem => {
    const processedColumn: ColumnConfigItem = { ...column };

    // 注入字典渲染（未自定义时）
    if (processedColumn.field && processedColumn.dictType) {
      const prevSlots = processedColumn.slots
        ? { ...processedColumn.slots }
        : {};
      if (!prevSlots.default) {
        prevSlots.default = createCachedDictRenderer(processedColumn);
      }
      processedColumn.slots = prevSlots;
    }

    // 注入 filters（未自定义时）
    if (processedColumn.filtersDictType) {
      const hasCustomFilters =
        Array.isArray(processedColumn.filters) &&
        processedColumn.filters.length > 0;
      if (!hasCustomFilters) {
        processedColumn.filters = buildFilterOptionsFromDict(
          processedColumn.filtersDictType
        ) as any;
      }
    }
    return processedColumn;
  };

  // 处理后的列配置
  const processedColumns = computed<ColumnConfigItem[]>(() => {
    // 依赖 tick 以触发重算
    void dictRefreshTick.value;
    const cols = rawColumns.value;
    if (!cols.length) return [];
    return cols.map((col) => enhanceColumn(col));
  });

  return {
    processedColumns,
  };
}
