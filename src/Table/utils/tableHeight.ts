/*
 * @Date: 2025-11-04 17:25:51
 * @LastEditTime: 2025-11-06 16:50:00
 * @FilePath: /ruoyi-36000Mng/src/components/Table/utils/tableHeight.ts
 * @Description: 计算表格高度
 */
import { nextTick } from 'vue';

export const getTableHeight = (): Promise<number> => {
  return new Promise((resolve) => {
    nextTick(() => {
      // 是否在 el-drawer 组件内
      const isInDrawer = !!document.querySelector('.el-drawer__body .page-template');
      if (isInDrawer) {
        const drawerBodyHeight = document.querySelector('.el-drawer__body')?.clientHeight || 0;
        const drawerHeaderHeight = document.querySelector('.el-drawer__header')?.clientHeight || 0;
        const headerHtml = document.querySelectorAll('.el-drawer__body #page-template-header');
        const headerHeight = Array.from(headerHtml).reduce((total, header) => total + header.clientHeight, 0);
        const toolBar = document.querySelectorAll('.el-drawer__body .vxe-toolbar');
        const toolBarHeight = Array.from(toolBar).reduce((total, toolbar) => total + toolbar.clientHeight, 0);
        resolve(drawerBodyHeight - drawerHeaderHeight - headerHeight - toolBarHeight - 10);
        return;
      }

      // 不在 el-drawer 内时，计算表格高度
      const appMinHeight = document.querySelector('.app-main')?.clientHeight || 0;
      const headerHtml = document.querySelectorAll('#page-template-header');
      const toolBar = document.querySelectorAll('.vxe-toolbar');
      const toolBarHeight = Array.from(toolBar).reduce((total, toolbar) => total + toolbar.clientHeight, 0);
      const headerHeight = Array.from(headerHtml).reduce((total, header) => total + header.clientHeight, 0);
      const tableHeight = appMinHeight - headerHeight - toolBarHeight;
      resolve(tableHeight % 2 == 0 ? tableHeight + 1 : tableHeight);
    });
  });
};
