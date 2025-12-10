/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/Table/components/tableOperation.ts
 * @Description: 表格工具栏操作按钮组件
 */
import { defineComponent, inject } from "vue";
import { OperateColumn } from "../types";
import { createOperateButton } from "../hooks/useOperateButton";
import { usePermissionCheck } from "../hooks/usePermissionCheck";
import type { pageDataType } from "../types";

/**
 * 表格工具栏操作按钮组件
 *
 * @description 渲染表格工具栏中的操作按钮（如新增、批量删除等）。
 * 自动处理权限过滤和显示条件判断
 *
 * @example
 * ```vue
 * <tableOperation
 *   :tableOperationConfig="operationConfig"
 *   formItemSize="small"
 * />
 * ```
 */
export default defineComponent({
  name: "TableOperation",
  props: {
    tableOperationConfig: {
      type: Array as () => OperateColumn[],
      default: () => [],
    },
    formItemSize: {
      type: String as () => "small" | "default" | "large" | "",
      default: "default",
    },
  },
  setup(props) {
    const pageData: pageDataType = inject("pageData")!;
    const { checkPermission } = usePermissionCheck();

    return () =>
      props.tableOperationConfig
        .filter((item) => checkPermission(item.hasPermi)) // 添加权限过滤
        .filter((item) =>
          item.show
            ? typeof item.show === "function"
              ? item.show(pageData)
              : item.show
            : true
        ) // 添加显示过滤
        .map((item) => {
          return createOperateButton(
            item,
            item,
            item.onClick || (() => {}),
            props.formItemSize || "default"
          );
        });
  },
});
