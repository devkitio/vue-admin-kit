/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/Table/components/tableOperation.ts
 * @Description: 按钮操作组件
 */
import { defineComponent, inject } from "vue";
import { OperateColumn } from "../types";
import { createOperateButton } from "../hooks/useOperateButton";
import { usePermissionCheck } from "../hooks/usePermissionCheck";
import type { pageDataType } from "../types";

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
