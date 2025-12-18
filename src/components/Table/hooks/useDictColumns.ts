/**
 * @file 字典列增强 Hook
 * @description 基于字典配置的表格列渲染与过滤增强
 * @module Table/hooks/useDictColumns
 */
import { computed, h, ref, watch } from "vue";
import { DictHelper } from "@/components/PageTemplate";
import type { ColumnConfigItem, pageDataType, DictDataOption } from "@/types";
import { preloadDicts, useDictReactive } from "@/shared/hooks/useDict";
import { getDictManager } from "@/shared/utils/DictManager";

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
  // 渲染器缓存，避免重复创建
  type CellRenderer = (arg: { row: any }) => any;
  const dictComponentCache = new Map<string, CellRenderer>();

  // 获取列配置源（优先动态列，兜底静态配置）
  const rawColumns = computed<ColumnConfigItem[]>(() => {
    const dynamicCols = pageData.tableOptions?.columns;
    if (Array.isArray(dynamicCols) && dynamicCols.length > 0) {
      return dynamicCols as ColumnConfigItem[];
    }
    return (pageData.columnsConfig as ColumnConfigItem[]) || [];
  });

  // 收集所有需要的字典类型
  const uniqueDictTypes = computed<string[]>(() => {
    const cols = rawColumns.value;
    const set = new Set<string>();
    // 遍历列配置提取字典类型
    cols.forEach((col) => {
      if (!col || typeof col !== "object") return;
      if (col.dictType) set.add(String(col.dictType));
      if (col.filtersDictType) set.add(String(col.filtersDictType));
    });
    return Array.from(set);
  });

  // 已加载字典快照
  const loadedSnapshot = new Set<string>();
  // 刷新触发器
  const dictRefreshTick = ref(0);

  // 确保字典已加载
  const ensureDictsLoaded = async (types: string[]) => {
    // 筛选未加载的类型
    const needLoad = types.filter((t) => !loadedSnapshot.has(t));
    if (needLoad.length === 0) return;
    // 预加载字典
    await preloadDicts(needLoad);
    // 标记已加载
    needLoad.forEach((t) => loadedSnapshot.add(t));
    // 触发列配置重算
    dictRefreshTick.value++;
  };

  // 监听字典类型变化，自动加载
  watch(
    uniqueDictTypes,
    (types) => {
      ensureDictsLoaded(types);
    },
    { immediate: true }
  );

  // 建立响应式字典数据源
  const initialTypes = uniqueDictTypes.value;
  const { dictData } = useDictReactive(...initialTypes);
  const dictDataMap = computed<Record<string, DictDataOption[]>>(() => {
    // 作为依赖锚点触发重算
    const raw = (
      dictData as unknown as { value: Record<string, DictDataOption[]> }
    ).value;
    return raw || {};
  });

  // 生成缓存 key
  const getDictCacheKey = (column: ColumnConfigItem) =>
    `${column.field}-${column.dictType}-${column.displayType || "text"}`;

  // 创建并缓存字典渲染函数
  const createCachedDictRenderer = (column: ColumnConfigItem): CellRenderer => {
    const cacheKey = getDictCacheKey(column);
    // 命中缓存则直接返回
    if (!dictComponentCache.has(cacheKey)) {
      // 创建渲染函数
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

  // 从字典构建筛选选项
  const buildFilterOptionsFromDict = (
    dictType: string
  ): { label: string; value: string | number }[] => {
    // 优先使用响应式数据
    const reactiveList = dictDataMap.value?.[dictType];
    const list =
      reactiveList && reactiveList.length > 0
        ? reactiveList
        : getDictManager().get(dictType) || [];
    // 转换为筛选选项格式
    return list.map((d) => ({ label: d.label, value: d.value }));
  };

  // 增强单列配置
  const enhanceColumn = (column: ColumnConfigItem): ColumnConfigItem => {
    const processedColumn: ColumnConfigItem = { ...column };

    // 注入字典渲染器（未自定义 slot 时）
    if (processedColumn.field && processedColumn.dictType) {
      const prevSlots = processedColumn.slots
        ? { ...processedColumn.slots }
        : {};
      if (!prevSlots.default) {
        prevSlots.default = createCachedDictRenderer(processedColumn);
      }
      processedColumn.slots = prevSlots;
    }

    // 注入筛选选项（未自定义 filters 时）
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

  // 处理后的列配置（响应式）
  const processedColumns = computed<ColumnConfigItem[]>(() => {
    // 依赖 tick 触发重算
    void dictRefreshTick.value;
    const cols = rawColumns.value;
    if (!cols.length) return [];
    // 逐列增强
    return cols.map((col) => enhanceColumn(col));
  });

  return {
    processedColumns,
  };
}
