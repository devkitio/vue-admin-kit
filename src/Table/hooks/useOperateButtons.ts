/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-06 16:45:00
 * @FilePath: /ruoyi-36000Mng/src/components/Table/hooks/useOperateButtons.ts
 * @Description: 表格操作按钮渲染组合逻辑
 */
import { h, unref, type MaybeRef } from "vue";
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
 * 表格内部操作按钮渲染组合
 * - 负责过滤权限、控制显示、超出数量折叠为“更多”下拉
 * - 通过 createOperateButton 生成单个操作按钮节点
 *
 * @param formItemSize 表单项尺寸（影响按钮样式）
 */
export function useOperateButtons(
  formItemSize: MaybeRef<"small" | "default" | "large" | "">
) {
  const resolveSize = () =>
    (unref(formItemSize) || "default") as "small" | "default" | "large" | "";
  /**
   * 创建“更多”下拉菜单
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
   * - 按钮数量超过 3 时：前 2 个 + “更多”下拉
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
        resolveSize()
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
          resolveSize()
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
