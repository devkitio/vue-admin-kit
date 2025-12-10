/**
 * @file 表格分页逻辑封装
 * @description 提供表格分页相关的处理函数
 *
 * 功能：
 * - 处理页码变化
 * - 处理每页条数变化
 * - 自动触发数据刷新
 *
 * @example
 * const { handlePageChange, handleSizeChange } = usePagination(pageData);
 */

import type { pageDataType } from "../types";

/**
 * 表格分页 Hook
 *
 * @description 封装表格分页的通用逻辑，包括页码变化和每页条数变化的处理
 * 变化后会自动调用 getData 刷新数据
 *
 * @param pageData - 页面共享数据（包含 params、api、getData 等）
 * @param searchDataSuccessCallback - 数据查询成功后的回调函数（可选）
 * @returns 分页处理函数对象
 *
 * @example
 * ```typescript
 * // 在 Table 组件中使用
 * const { handlePageChange, handleSizeChange, getData } = usePagination(
 *   pageData,
 *   (res) => console.log('数据加载成功', res)
 * );
 *
 * // 绑定到分页组件
 * // <el-pagination
 * //   @current-change="handlePageChange"
 * //   @size-change="handleSizeChange"
 * // />
 * ```
 */
export function usePagination(
  pageData: pageDataType,
  searchDataSuccessCallback?: any
) {
  /**
   * 处理页码变化
   *
   * @description 更新当前页码并刷新数据
   *
   * @param pageNum - 新的页码
   */
  function handlePageChange(pageNum: number) {
    if (pageData.params) {
      pageData.params.pageNum = pageNum;
    }
    getData();
  }

  /**
   * 处理每页条数变化
   *
   * @description 更新每页条数，重置页码为 1，并刷新数据
   *
   * @param pageSize - 新的每页条数
   */
  function handleSizeChange(pageSize: number) {
    if (pageData.params) {
      // 切换每页条数时，重置到第一页
      pageData.params.pageNum = 1;
      pageData.params.pageSize = pageSize;
    }
    getData();
  }

  /**
   * 获取数据
   *
   * @description 调用 pageData.getData 方法刷新表格数据
   */
  function getData() {
    if (pageData.getData && pageData.api?.list) {
      pageData.getData(pageData.api.list, searchDataSuccessCallback);
    }
  }

  return {
    /** 处理页码变化 */
    handlePageChange,
    /** 处理每页条数变化 */
    handleSizeChange,
    /** 手动刷新数据 */
    getData,
  };
}
