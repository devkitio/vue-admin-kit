/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/Table/hooks/usePagination.ts
 * @Description: 表格分页逻辑封装
 */
import type { pageDataType } from "../types";

/**
 * 表格分页逻辑封装
 * @param pageData 页面共享数据（包含 params、api 等）
 * @param searchDataSuccessCallback 数据查询成功后的回调（可选）
 */
export function usePagination(
  pageData: pageDataType,
  searchDataSuccessCallback?: any
) {
  // 处理页码变化
  function handlePageChange(pageNum: number) {
    if (pageData.params) {
      pageData.params.pageNum = pageNum;
    }
    getData();
  }

  // 处理每页条数变化
  function handleSizeChange(pageSize: number) {
    if (pageData.params) {
      pageData.params.pageNum = 1;
      pageData.params.pageSize = pageSize;
    }
    getData();
  }

  // 获取数据
  function getData() {
    if (pageData.getData && pageData.api?.list) {
      pageData.getData(pageData.api.list, searchDataSuccessCallback);
    }
  }

  return {
    handlePageChange,
    handleSizeChange,
    getData,
  };
}
