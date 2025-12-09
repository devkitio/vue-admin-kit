import { h } from "vue";
import {
  ElButton,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
} from "element-plus";
import type { OperateColumn } from "../types";

/**
 * 创建操作按钮或下拉分组按钮
 * @param item 按钮配置（支持下拉分组）
 * @param row 当前行数据（用于回调入参）
 * @param onClick 点击回调（普通按钮或下拉主按钮）
 * @param size 按钮尺寸
 */
export function createOperateButton(
  item: OperateColumn,
  row: any,
  onClick: (row: any) => void,
  size: "small" | "default" | "large" | ""
) {
  let disabled: boolean = false;
  if (typeof item.disabled === "function") {
    disabled = !!item.disabled();
  } else if (typeof item.disabled === "boolean") {
    disabled = item.disabled;
  }

  if ("dropdown" in item && item.dropdown && Array.isArray(item.children)) {
    return h(
      ElDropdown,
      {
        type: item.type || "primary",
        size: item.size || size || "default",
        disabled,
        splitButton: true,
        onClick: () => onClick(row), // 左侧按钮的点击事件
      },
      {
        default: () => item.title, // 左侧按钮的文本
        dropdown: () =>
          h(ElDropdownMenu, {}, () =>
            item.children?.map((child) => {
              return h(
                ElDropdownItem,
                {
                  onClick: () => child.onClick?.(row),
                },
                () => child.title
              );
            })
          ),
      }
    );
  }

  return h(
    ElButton,
    {
      type: item.type || "",
      size: item.size || size || "default",
      disabled,
      icon: item.icon || "",
      text: item.text || false,
      link: item.link || false,
      onClick: () => onClick(row),
    },
    () => item.title
  );
}
