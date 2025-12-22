/**
 * @file 标签列增强 Hook
 * @description 基于 tags 配置的表格列渲染增强
 * @module Table/hooks/useTagColumns
 */
import { computed, h, type Ref, isRef } from "vue";
import { ElTag } from "element-plus";
import type { ColumnConfigItem, TagItem } from "@/types";
import { normalizeTagsData, resolveTagProps } from "../utils/tagHelpers";

/**
 * 单元格渲染函数类型
 */
type CellRenderer = (arg: { row: any }) => any;

/**
 * 标签列增强 Hook
 *
 * @description 自动处理表格中配置了 tags 属性的列：
 * - 为标签列自动注入渲染函数，在单元格内容后显示标签
 * - 支持多种标签数据格式（字符串数组、对象数组、单字符串）
 * - 支持标签数量限制和省略显示
 *
 * @param columns - 列配置数组或响应式引用
 * @returns 返回处理后的列配置
 *
 * @example
 * ```ts
 * // 在 Table 组件中使用
 * const { processedColumns } = useTagColumns(rawColumns);
 *
 * // 列配置示例
 * const columns = [
 *   {
 *     field: 'customerName',
 *     title: '客户名称',
 *     tags: {
 *       field: 'tagList',      // 标签数据来源字段
 *       typeMap: {             // 按标签文本映射类型
 *         '利宝黑': 'danger',
 *         'VIP': 'success'
 *       },
 *       max: 3                 // 最多显示3个标签
 *     }
 *   }
 * ];
 * ```
 */
export function useTagColumns(
  columns: ColumnConfigItem[] | Ref<ColumnConfigItem[]>
) {
  // 渲染器缓存
  const tagsRendererCache = new Map<string, CellRenderer>();

  /**
   * 生成标签渲染器缓存 key
   */
  const getTagsCacheKey = (column: ColumnConfigItem): string =>
    `tags-${column.field}-${column.tags?.field || column.field}`;

  /**
   * 创建标签渲染函数
   * @description 根据列配置中的 tags 属性创建单元格渲染函数
   * @param column - 列配置
   * @returns 单元格渲染函数
   *
   * Requirements: 1.1, 1.2, 1.3
   */
  const createTagsRenderer = (column: ColumnConfigItem): CellRenderer => {
    const tagsConfig = column.tags!;
    // 标签数据来源字段，默认使用当前列的 field（Requirements: 1.2, 1.3）
    const dataField = tagsConfig.field || column.field;
    const labelKey = tagsConfig.labelKey || "label";
    const typeKey = tagsConfig.typeKey || "type";

    return ({ row }) => {
      // 获取单元格原始值
      const cellValue = row[column.field!];
      // 获取标签数据：优先使用静态 data，否则从 row 字段读取
      const tagsData =
        tagsConfig.data !== undefined ? tagsConfig.data : row[dataField!];

      // 解析标签数据为统一格式
      const tags = normalizeTagsData(tagsData, labelKey, typeKey);

      // 如果没有标签数据，只显示单元格文本
      if (tags.length === 0) {
        return h("div", { class: "cell-with-tags" }, [
          cellValue != null ? h("span", String(cellValue)) : null,
        ]);
      }

      // 应用 max 限制（Requirements: 4.1, 4.2）
      const maxCount = tagsConfig.max;
      const visibleTags =
        maxCount && maxCount > 0 ? tags.slice(0, maxCount) : tags;
      const hiddenCount = tags.length - visibleTags.length;

      // 构建渲染内容
      const children: any[] = [];

      // 添加单元格文本
      if (cellValue != null) {
        children.push(h("span", String(cellValue)));
      }

      // 渲染可见标签
      visibleTags.forEach((tag: TagItem) => {
        const tagProps = resolveTagProps(tag, tagsConfig);
        children.push(
          h(
            ElTag,
            {
              ...tagProps,
              class: "ml-1",
            },
            () => tag.label
          )
        );
      });

      // 渲染省略提示（+N）（Requirements: 4.2）
      if (hiddenCount > 0) {
        children.push(
          h(
            ElTag,
            {
              type: "info",
              size: tagsConfig.size || "small",
              class: "ml-1",
            },
            () => `+${hiddenCount}`
          )
        );
      }

      return h("div", { class: "cell-with-tags" }, children);
    };
  };

  /**
   * 创建并缓存标签渲染函数
   * @param column - 列配置
   * @returns 缓存的渲染函数
   */
  const createCachedTagsRenderer = (column: ColumnConfigItem): CellRenderer => {
    const cacheKey = getTagsCacheKey(column);
    if (!tagsRendererCache.has(cacheKey)) {
      tagsRendererCache.set(cacheKey, createTagsRenderer(column));
    }
    return tagsRendererCache.get(cacheKey)!;
  };

  /**
   * 增强单列（注入标签渲染）
   * @param column - 原始列配置
   * @returns 增强后的列配置
   *
   * Requirements: 1.1, 4.1, 4.2
   */
  const enhanceColumn = (column: ColumnConfigItem): ColumnConfigItem => {
    // 没有 tags 配置，直接返回
    if (!column.field || !column.tags) {
      return column;
    }

    const processedColumn: ColumnConfigItem = { ...column };

    // 注入标签渲染（未自定义 slots.default 时）
    const prevSlots = processedColumn.slots ? { ...processedColumn.slots } : {};
    if (!prevSlots.default) {
      prevSlots.default = createCachedTagsRenderer(processedColumn);
    }
    processedColumn.slots = prevSlots;

    return processedColumn;
  };

  /**
   * 处理后的列配置
   */
  const processedColumns = computed<ColumnConfigItem[]>(() => {
    const cols = isRef(columns) ? columns.value : columns;
    if (!cols || cols.length === 0) return [];
    return cols.map((col) => enhanceColumn(col));
  });

  return {
    processedColumns,
    // 导出工具函数供外部使用
    createTagsRenderer,
    enhanceColumn,
  };
}
