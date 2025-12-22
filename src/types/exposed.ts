/**
 * @file PageTemplate 组件暴露的实例方法类型
 * @description 定义 PageTemplate 组件通过 ref 暴露给父组件的方法
 * @module types/exposed
 */

/**
 * PageTemplate 组件暴露的实例方法
 * @description 通过 ref 获取组件实例后可调用的方法
 *
 * @example
 * ```ts
 * import { ref } from 'vue'
 * import type { PageTemplateExposed } from 'vue-admin-kit'
 *
 * const pageTemplateRef = ref<PageTemplateExposed>()
 *
 * // 调用新增方法
 * pageTemplateRef.value?.handleAdd({ status: '1' })
 *
 * // 调用编辑方法
 * pageTemplateRef.value?.handleEdit(row)
 *
 * // 调用搜索方法
 * pageTemplateRef.value?.handleSearch()
 * ```
 */
export interface PageTemplateExposed {
  /**
   * 导入文件
   * @param importApi - 导入接口函数
   * @param getData - 导入成功后刷新数据的回调
   * @param downloadErrorFileApi - 下载错误文件的接口（可选）
   * @param errorFileName - 错误文件名（可选）
   */
  importFile: (
    importApi: (formData: FormData) => Promise<any>,
    getData: () => void,
    downloadErrorFileApi?: (errorId: any) => Promise<Blob>,
    errorFileName?: string
  ) => Promise<void>;

  /**
   * 新增数据
   * @param data - 初始数据（可选）
   * @param row - 关联行数据（可选）
   */
  handleAdd: (data?: Record<string, any>, row?: Record<string, any>) => void;

  /**
   * 编辑数据
   * @param row - 行数据
   * @param params - 额外参数（可选）
   */
  handleEdit: (row: any, params?: Record<string, any>) => Promise<void>;

  /**
   * 查看详情
   * @param row - 行数据
   */
  handleDetail: (row: any) => Promise<void>;

  /**
   * 删除数据
   * @param ids - 要删除的 ID 数组
   */
  handleDelete: (ids: any[]) => Promise<void>;

  /**
   * 执行搜索
   */
  handleSearch: () => void;

  /**
   * 重置搜索
   */
  handleReset: () => void;

  /**
   * 下载文件
   * @param api - 下载接口函数
   * @param fileName - 文件名
   */
  downloadFile: (api: () => Promise<Blob>, fileName: string) => Promise<void>;
}
