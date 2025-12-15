/**
 * @file PageTemplate 组件暴露的实例方法类型
 * @description 定义 PageTemplate 组件通过 ref 暴露给父组件的方法
 * @module types/exposed
 */

/** PageTemplate 组件暴露的实例方法 */
export interface PageTemplateExposed {
  /** 导入文件 */
  importFile: (
    api: (data: FormData) => Promise<any>,
    templateName?: string,
    successCallback?: () => void
  ) => Promise<void>;

  /** 新增数据 */
  handleAdd: (data?: Record<string, any>, row?: Record<string, any>) => void;

  /** 编辑数据 */
  handleEdit: (row: any, params?: Record<string, any>) => Promise<void>;

  /** 查看详情 */
  handleDetail: (row: any) => Promise<void>;

  /** 删除数据 */
  handleDelete: (ids: any[]) => Promise<void>;

  /** 执行搜索 */
  handleSearch: () => void;

  /** 重置搜索 */
  handleReset: () => void;

  /** 下载文件 */
  downloadFile: (api: () => Promise<Blob>, fileName: string) => Promise<void>;
}
