/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/Table/hooks/useOperateButtons.ts
 * @Description: 表格操作按钮渲染组合逻辑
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
import { createOperateButton } from "./useOperateButton";
import type { pageDataType, OperateColumn } from "../types";

/**
 * 表格操作按钮渲染 Hook
 *
 * @description 提供表格操作列的按钮渲染逻辑，包括：
 * - 权限过滤：根据 hasPermi 配置过滤无权限的按钮
 * - 显示控制：根据 show 配置动态控制按钮显示
 * - 折叠处理：超过 3 个按钮时，前 2 个直接显示，其余折叠到"更多"下拉菜单
 * - 分隔符：按钮之间自动添加竖线分隔符
 *
 * @param formItemSize - 表单项尺寸，影响按钮样式（'small' | 'default' | 'large' | ''）
 * @returns 返回 renderOperateButtons 渲染函数
 *
 * @example
 * ```ts
 * const { renderOperateButtons } = useOperateButtons('small');
 *
 * // 在表格操作列中使用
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
   * - 使用原始配置的 onClick 作为下拉项的触发回调
   * @param moreButtons 下拉项的展示节点列表（无 onClick）
   * @param moreButtonConfigs 下拉项原始配置（含 onClick）
   * @param row 当前行数据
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
        onCommand: (index: number) => {
          const config = moreButtonConfigs[index];
          if (config && config.onClick) {
            config.onClick(row);
          }
        },
      },
      {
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
                h(
                  ElIcon,
                  { style: { marginLeft: "4px" } },
                  { default: () => h(ArrowDown) }
                ),
              ],
            }
          ),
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
                    {
                      default: () => btn,
                    }
                  )
                ),
            }
          ),
      }
    );
  };

  /**
   * 在按钮节点之间添加竖线分隔符
   * @param buttons 按钮节点列表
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
   * - 自动权限过滤、显示控制
   * - 按钮数量超过 3 时：前 2 个 + "更多"下拉
   * @param operateColumns 操作按钮配置列表
   * @param pageData 页面级数据（用于 show 的动态判断）
   * @param checkPermission 权限校验函数（入参为权限码数组）
   * @param row 当前行数据
   */
  const renderOperateButtons = (
    operateColumns: OperateColumn[],
    pageData: pageDataType,
    checkPermission: (perms?: string[]) => boolean,
    row: any
  ) => {
    const filteredColumns = operateColumns
      .filter((item) => checkPermission(item.hasPermi))
      .filter((item) =>
        item.show
          ? typeof item.show === "function"
            ? item.show(pageData, row)
            : item.show
          : true
      );

    let buttons = filteredColumns.map((item) => {
      return createOperateButton(
        item,
        row,
        item.onClick || (() => {}),
        formItemSize
      );
    });

    if (buttons.length > 3) {
      const mainButtons = buttons.slice(0, 2);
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

    return addSeparators(buttons);
  };

  return {
    renderOperateButtons,
  };
}
