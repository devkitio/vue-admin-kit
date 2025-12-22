/**
 * @file 表格操作按钮渲染
 * @description 提供表格操作列的按钮渲染逻辑
 * @module Table/hooks/useOperateButtons
 */
import { h } from "vue";
import {
  ElDropdown,
  ElButton,
  ElDropdownMenu,
  ElDropdownItem,
  ElIcon,
} from "element-plus";
import { ArrowDown } from "@element-plus/icons-vue";
import type { pageDataType, OperateColumn } from "@/types";

// ============================================================
// 单个按钮创建
// ============================================================

/**
 * 创建操作按钮或下拉分组按钮
 *
 * @description 根据配置创建单个操作按钮，支持普通按钮和下拉分组按钮
 *
 * @param item - 操作按钮配置
 * @param row - 当前行数据
 * @param onClick - 点击回调函数
 * @param size - 按钮尺寸
 * @returns VNode 按钮节点
 */
export function createOperateButton(
  item: OperateColumn,
  row: any,
  onClick: (row: any) => void,
  size: "small" | "default" | "large" | ""
) {
  // 解析禁用状态
  let disabled: boolean = false;
  if (typeof item.disabled === "function") {
    disabled = !!item.disabled();
  } else if (typeof item.disabled === "boolean") {
    disabled = item.disabled;
  }

  // 下拉分组按钮
  if ("dropdown" in item && item.dropdown && Array.isArray(item.children)) {
    return h(
      ElDropdown,
      {
        type: item.type || "primary",
        size: item.size || size || "default",
        disabled,
        splitButton: true,
        onClick: () => onClick(row),
      },
      {
        // 主按钮文本
        default: () => item.title,
        // 下拉菜单项
        dropdown: () =>
          h(ElDropdownMenu, {}, () =>
            item.children?.map((child) => {
              return h(
                ElDropdownItem,
                { onClick: () => child.onClick?.(row) },
                () => child.title
              );
            })
          ),
      }
    );
  }

  // 普通按钮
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

// ============================================================
// 按钮列表渲染 Hook
// ============================================================

/**
 * 表格操作按钮渲染 Hook
 *
 * @description 提供表格操作列的按钮渲染逻辑，包括：
 * - 权限过滤：根据 hasPermi 配置过滤无权限的按钮
 * - 显示控制：根据 show 配置动态控制按钮显示
 * - 折叠处理：超过 3 个按钮时，前 2 个直接显示，其余折叠到"更多"下拉菜单
 *
 * @param formItemSize - 按钮尺寸
 * @returns 返回包含 renderOperateButtons 方法的对象
 *
 * @example
 * ```typescript
 * const { renderOperateButtons } = useOperateButtons('small');
 *
 * // 在表格列配置中使用
 * const operateColumn = {
 *   field: 'option',
 *   title: '操作',
 *   slots: {
 *     default: ({ row }) => renderOperateButtons(
 *       operateColumns,
 *       pageData,
 *       checkPermission,
 *       row
 *     )
 *   }
 * };
 * ```
 */
export function useOperateButtons(
  formItemSize: "small" | "default" | "large" | ""
) {
  /**
   * 创建"更多"下拉菜单
   */
  const createMoreDropdown = (
    moreButtons: any[],
    moreButtonConfigs: OperateColumn[],
    row: any
  ) => {
    return h(
      ElDropdown,
      {
        style: {
          display: "inline-flex",
          alignItems: "center",
          verticalAlign: "middle",
        },
        // 点击菜单项时触发对应配置的 onClick
        onCommand: (index: number) => {
          const config = moreButtonConfigs[index];
          if (config && config.onClick) {
            config.onClick(row);
          }
        },
      },
      {
        // 触发按钮
        default: () =>
          h(
            ElButton,
            {
              link: true,
              size: "small",
              style: {
                padding: "0",
                border: "none",
                outline: "none",
                boxShadow: "none",
              },
            },
            {
              default: () => [
                "更多",
                // 下拉箭头图标
                h(
                  ElIcon,
                  { style: { marginLeft: "4px" } },
                  { default: () => h(ArrowDown) }
                ),
              ],
            }
          ),
        // 下拉菜单内容
        dropdown: () =>
          h(
            ElDropdownMenu,
            {},
            {
              default: () =>
                moreButtons.map((btn, index) =>
                  h(
                    ElDropdownItem,
                    { command: index, key: index },
                    { default: () => btn }
                  )
                ),
            }
          ),
      }
    );
  };

  /**
   * 在按钮节点之间添加竖线分隔符
   */
  const addSeparators = (buttons: any[]) => {
    const result: any[] = [];
    buttons.forEach((button: any, index: number) => {
      result.push(button);
      if (index < buttons.length - 1) {
        result.push(
          h("span", { style: { margin: "0 6px", color: "#ccc" } }, "|")
        );
      }
    });
    return result;
  };

  /**
   * 渲染操作按钮列表
   */
  const renderOperateButtons = (
    operateColumns: OperateColumn[],
    pageData: pageDataType,
    checkPermission: (perms?: string[]) => boolean,
    row: any
  ) => {
    // 过滤：权限检查 + 显示条件
    const filteredColumns = operateColumns
      .filter((item) => checkPermission(item.hasPermi))
      .filter((item) =>
        item.show
          ? typeof item.show === "function"
            ? item.show(pageData, row)
            : item.show
          : true
      );

    // 创建按钮节点
    let buttons = filteredColumns.map((item) => {
      return createOperateButton(
        item,
        row,
        item.onClick || (() => {}),
        formItemSize
      );
    });

    // 超过 3 个按钮时折叠到"更多"
    if (buttons.length > 3) {
      // 前 2 个直接显示
      const mainButtons = buttons.slice(0, 2);
      // 剩余折叠到下拉菜单
      const moreButtonConfigs = filteredColumns.slice(2);
      const moreButtons = moreButtonConfigs.map((item) => {
        return createOperateButton(
          { ...item, onClick: undefined },
          row,
          () => {},
          formItemSize
        );
      });
      buttons = [
        ...mainButtons,
        createMoreDropdown(moreButtons, moreButtonConfigs, row),
      ];
    }

    // 添加分隔符
    return addSeparators(buttons);
  };

  return { renderOperateButtons };
}
