/*
 * @Date: 2025-10-14 16:33:06
 * @LastEditTime: 2025-12-16 15:27:55
 * @FilePath: /PageTemplate/src/components/Table/hooks/useTableConfig.ts
 * @Description: 表格配置组合函数
 */
import { computed, type Ref } from "vue";
import { VxeColumnPropTypes } from "vxe-table";
import { useOperateButtons } from "./useOperateButtons";
import type {
  pageDataType,
  ColumnConfigItem,
  OperateColumnBase,
} from "@/types";

/**
 * 表格配置 Hook
 *
 * @description 组装完整的表格配置，包括：
 * - 基础列配置：添加默认属性（tooltip、对齐方式、最小宽度等）
 * - 操作列配置：根据权限和显示条件动态生成操作列
 * - 列宽计算：根据操作按钮数量和标题长度自动计算操作列宽度
 * - 显示过滤：根据 show 配置过滤不显示的列
 *
 * @param pageData - 页面共享数据对象
 * @param checkPermission - 权限检查函数，接收权限码数组返回是否有权限
 * @param formItemSize - 表单项尺寸，影响操作按钮样式
 * @param externalColumns - 可选的外部列配置（如字典增强后的列），优先使用
 * @returns 返回表格配置相关的计算属性
 *
 * @example
 * ```ts
 * const { baseTableOptions, finalColumns } = useTableConfig(
 *   pageData,
 *   checkPermission,
 *   'small',
 *   processedColumns
 * );
 *
 * // 在模板中使用
 * <vxe-grid :columns="finalColumns" v-bind="baseTableOptions" />
 * ```
 */
export function useTableConfig(
  pageData: pageDataType,
  checkPermission: (perms?: string[]) => boolean,
  formItemSize: "small" | "default" | "large" | "" | undefined,
  externalColumns?: Ref<ColumnConfigItem[]>
) {
  const { renderOperateButtons } = useOperateButtons(formItemSize || "default");

  // 缓存表格基础配置，避免每次重新创建整个对象
  const baseTableOptions = computed(() => {
    const { tableOptions } = pageData;
    return tableOptions;
  });

  // 缓存表格列配置，避免重复计算
  const tableColumnsConfig = computed(() => {
    // 优先使用外部传入的列配置，否则使用 pageData 中的配置
    const columns =
      externalColumns?.value || baseTableOptions.value?.columns || [];

    // 统一添加默认属性（只计算一次）
    // 注意：用户在列配置中设置的属性优先级更高
    return (columns as ColumnConfigItem[]).map((column) => ({
      showOverflow: "tooltip" as VxeColumnPropTypes.ShowOverflow,
      minWidth: 200,
      ...column, // 用户配置放在最后，确保可以覆盖默认值
    }));
  });

  // 缓存操作列配置
  const operateColumnConfig = computed(() => {
    const { operateColumns = [] } = baseTableOptions.value || {};

    if (!operateColumns.length) return null;

    const filteredColumns = operateColumns
      .filter((item: OperateColumnBase) => checkPermission(item.hasPermi))
      .filter((item: OperateColumnBase) =>
        item.show
          ? typeof item.show === "function"
            ? item.show(pageData)
            : item.show
          : true
      );

    // 根据操作列数量和标题长度动态设置宽度
    let width = 0;
    const wordWidth = 20; // 每个字的平均宽度估算
    const lineWidth = 20; // 每个操作按钮间隔宽度估算

    if (filteredColumns.length >= 3) {
      const titleLength = filteredColumns
        .slice(0, 2)
        .reduce(
          (total: number, col: OperateColumnBase) =>
            total + (col.title ? col.title.length : 0),
          0
        );
      // 前两个标题 + 更多 连个字
      width =
        titleLength * wordWidth +
        2 * wordWidth +
        (filteredColumns.length - 1) * lineWidth;
    } else if (filteredColumns.length == 1) {
      const computedWidth = filteredColumns[0].title
        ? filteredColumns[0].title.length * wordWidth
        : 0;
      width = Math.max(computedWidth, 70);
    } else {
      // 小于等于两个操作列 计算所有标题长度 + 间隔宽度
      const titleLength = filteredColumns.reduce(
        (total: number, col: OperateColumnBase) =>
          total + (col.title ? col.title.length : 0),
        0
      );
      width =
        titleLength * wordWidth + (filteredColumns.length - 1) * lineWidth;
    }

    return {
      field: "option",
      title: "操作",
      fixed: "right" as VxeColumnPropTypes.Fixed,
      visible: true,
      width: width,
      showOverflow: false,
      align: "center" as VxeColumnPropTypes.Align,
      slots: {
        default: ({ row }: { row: any }) => {
          return renderOperateButtons(
            operateColumns,
            pageData,
            checkPermission,
            row
          );
        },
      },
    };
  });

  // 完整列配置
  const allColumns = computed(() => {
    return operateColumnConfig.value
      ? [...tableColumnsConfig.value, operateColumnConfig.value]
      : tableColumnsConfig.value;
  });

  //过滤是否显示
  const finalColumns = computed(() => {
    return allColumns.value.filter((item) => {
      const column = item as ColumnConfigItem;
      if (!column.show) return true;
      if (typeof column.show === "function") {
        return column.show({ pageData });
      }
      return column.show;
    });
  });

  return {
    baseTableOptions,
    tableColumnsConfig,
    operateColumnConfig,
    finalColumns,
  };
}
