/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-06 16:45:00
 * @FilePath: /ruoyi-36000Mng/src/components/Table/hooks/usePagination.ts
 * @Description: 表格分页逻辑封装
 */
import type { pageDataType } from '../types';

/**
 * 表格分页逻辑封装
 * @param pageData 页面共享数据（包含 params、api 等）
 * @param searchDataSuccessCallback 数据查询成功后的回调（可选）
 */
export function usePagination(pageData: pageDataType, searchDataSuccessCallback?) {
  // 处理页码变化
  function handlePageChange(pageNum: number) {
    pageData.params.pageNum = pageNum;
    getData();
  }

  // 处理每页条数变化
  function handleSizeChange(pageSize: number) {
    pageData.params.pageNum = 1;
    pageData.params.pageSize = pageSize;
    getData();
  }

  // 获取数据
  function getData() {
    pageData.getData(pageData.api.list, searchDataSuccessCallback);
  }

  return {
    handlePageChange,
    handleSizeChange,
    getData
  };
}
