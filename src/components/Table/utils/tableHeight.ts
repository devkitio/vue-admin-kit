/*
 * @Date: 2025-11-04 17:25:51
 * @LastEditTime: 2025-12-10 16:52:31
 * @FilePath: /ruoyi/PageTemplate/src/Table/utils/tableHeight.ts
 * @Description: 计算表格高度
 */
import { nextTick } from "vue";

/**
 * 获取表格高度
 *
 * @description 根据页面布局自动计算表格可用高度，支持两种场景：
 * - 在 el-drawer 抽屉组件内：计算抽屉内可用高度
 * - 在普通页面内：计算 app-main 容器内可用高度
 *
 * 计算逻辑会自动扣除页面头部、工具栏等元素的高度
 *
 * @returns Promise<number> 计算后的表格高度（像素）
 *
 * @example
 * ```ts
 * // 在组件中使用
 * const height = await getTableHeight();
 * tableOptions.height = height;
 *
 * // 配合 usePackageAppConfig 使用
 * const appConfig = usePackageAppConfig();
 * await appConfig.setTableHeight(); // 内部调用 getTableHeight
 * ```
 */
export const getTableHeight = (): Promise<number> => {
  return new Promise((resolve) => {
    nextTick(() => {
      // 是否在 el-drawer 组件内
      const isInDrawer = !!document.querySelector(
        ".el-drawer__body .page-template"
      );
      if (isInDrawer) {
        const drawerBodyHeight =
          document.querySelector(".el-drawer__body")?.clientHeight || 0;
        const drawerHeaderHeight =
          document.querySelector(".el-drawer__header")?.clientHeight || 0;
        const headerHtml = document.querySelectorAll(
          ".el-drawer__body #page-template-header"
        );
        const headerHeight = Array.from(headerHtml).reduce(
          (total, header) => total + header.clientHeight,
          0
        );
        const toolBar = document.querySelectorAll(
          ".el-drawer__body .vxe-toolbar"
        );
        const toolBarHeight = Array.from(toolBar).reduce(
          (total, toolbar) => total + toolbar.clientHeight,
          0
        );
        resolve(
          drawerBodyHeight -
            drawerHeaderHeight -
            headerHeight -
            toolBarHeight -
            10
        );
        return;
      }

      // 不在 el-drawer 内时，计算表格高度
      const appMinHeight =
        document.querySelector(".app-main")?.clientHeight || 0;
      const headerHtml = document.querySelectorAll("#page-template-header");
      const toolBar = document.querySelectorAll(".vxe-toolbar");
      const toolBarHeight = Array.from(toolBar).reduce(
        (total, toolbar) => total + toolbar.clientHeight,
        0
      );
      const headerHeight = Array.from(headerHtml).reduce(
        (total, header) => total + header.clientHeight,
        0
      );
      const tableHeight = appMinHeight - headerHeight - toolBarHeight;
      resolve(tableHeight % 2 == 0 ? tableHeight + 1 : tableHeight);
    });
  });
};
