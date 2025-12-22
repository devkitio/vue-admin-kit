/**
 * @file 表格配置组合函数
 * @description 组装完整的表格配置，包括列配置和操作列
 * @module Table/hooks/useTableConfig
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
  // 初始化操作按钮渲染器
  const { renderOperateButtons } = useOperateButtons(formItemSize || "default");

  // 基础表格配置（缓存避免重复创建）
  const baseTableOptions = computed(() => {
    const { tableOptions } = pageData;
    return tableOptions;
  });

  // 表格列配置（添加默认属性）
  const tableColumnsConfig = computed(() => {
    // 优先外部列配置，否则用 pageData 配置
    const columns =
      externalColumns?.value || baseTableOptions.value?.columns || [];

    // 添加默认属性，用户配置优先级更高
    return (columns as ColumnConfigItem[]).map((column) => ({
      showOverflow: "tooltip" as VxeColumnPropTypes.ShowOverflow,
      minWidth: 200,
      ...column,
    }));
  });

  // 操作列配置（权限过滤 + 动态宽度）
  const operateColumnConfig = computed(() => {
    const { operateColumns = [] } = baseTableOptions.value || {};
    if (!operateColumns.length) return null;

    // 过滤：权限检查 + 显示条件
    const filteredColumns = operateColumns
      .filter((item: OperateColumnBase) => checkPermission(item.hasPermi))
      .filter((item: OperateColumnBase) =>
        item.show
          ? typeof item.show === "function"
            ? item.show(pageData)
            : item.show
          : true
      );

    // 动态计算操作列宽度
    let width = 0;
    const wordWidth = 20; // 每字宽度
    const lineWidth = 20; // 分隔符宽度

    if (filteredColumns.length >= 3) {
      // 3个以上：前2个 + "更多"
      const titleLength = filteredColumns
        .slice(0, 2)
        .reduce(
          (total: number, col: OperateColumnBase) =>
            total + (col.title ? col.title.length : 0),
          0
        );
      width =
        titleLength * wordWidth +
        2 * wordWidth +
        (filteredColumns.length - 1) * lineWidth;
    } else if (filteredColumns.length == 1) {
      // 单个按钮：最小70px
      const computedWidth = filteredColumns[0].title
        ? filteredColumns[0].title.length * wordWidth
        : 0;
      width = Math.max(computedWidth, 70);
    } else {
      // 2个按钮：累加标题长度
      const titleLength = filteredColumns.reduce(
        (total: number, col: OperateColumnBase) =>
          total + (col.title ? col.title.length : 0),
        0
      );
      width =
        titleLength * wordWidth + (filteredColumns.length - 1) * lineWidth;
    }

    // 返回操作列配置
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

  // 合并基础列 + 操作列
  const allColumns = computed(() => {
    return operateColumnConfig.value
      ? [...tableColumnsConfig.value, operateColumnConfig.value]
      : tableColumnsConfig.value;
  });

  // 最终列配置（过滤隐藏列）
  const finalColumns = computed(() => {
    return allColumns.value.filter((item) => {
      const column = item as ColumnConfigItem;
      if (!column.show) return true; // 无 show 配置默认显示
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
