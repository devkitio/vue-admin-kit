/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/Table/hooks/useOperateButton.ts
 * @Description: 表格操作按钮创建函数
 */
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
 *
 * @description 根据配置创建单个操作按钮，支持两种模式：
 * - 普通按钮：直接渲染 ElButton
 * - 下拉分组按钮：渲染带下拉菜单的 ElDropdown（splitButton 模式）
 *
 * @param item - 按钮配置对象
 * @param item.title - 按钮文本
 * @param item.type - 按钮类型（primary、success、warning、danger 等）
 * @param item.size - 按钮尺寸
 * @param item.icon - 按钮图标
 * @param item.text - 是否为文字按钮
 * @param item.link - 是否为链接按钮
 * @param item.disabled - 是否禁用（支持函数或布尔值）
 * @param item.dropdown - 是否为下拉分组模式
 * @param item.children - 下拉菜单子项配置
 * @param row - 当前行数据，传递给点击回调
 * @param onClick - 点击回调函数
 * @param size - 默认按钮尺寸
 * @returns 渲染的 VNode 节点
 *
 * @example
 * ```ts
 * // 普通按钮
 * createOperateButton(
 *   { title: '编辑', type: 'primary', link: true },
 *   row,
 *   (row) => handleEdit(row),
 *   'small'
 * );
 *
 * // 下拉分组按钮
 * createOperateButton(
 *   {
 *     title: '审核',
 *     dropdown: true,
 *     children: [
 *       { title: '通过', onClick: (row) => approve(row) },
 *       { title: '拒绝', onClick: (row) => reject(row) }
 *     ]
 *   },
 *   row,
 *   (row) => handleDefault(row),
 *   'small'
 * );
 * ```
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
