/**
 * @file PageTemplate 组件暴露的实例方法类型
 * @description 定义 PageTemplate 组件通过 ref 暴露给父组件的方法
 * @module types/exposed
 */

/**
 * PageTemplate 组件暴露的实例方法
 * @description 通过 ref 获取组件实例后可调用的方法
 */
export interface PageTemplateExposed {
  /**
   * 导入文件
   * @param api - 导入接口
   * @param templateName - 模板名称
   * @param successCallback - 成功回调
   */
  importFile: (
    importApi: (formData: FormData) => Promise<any>,
    getData: () => void,
    downloadErrorFileApi?: (errorId: any) => Promise<Blob>,
    errorFileName?: string
  ) => Promise<void>;

  /**
   * 新增数据
   * @param data - 初始数据
   * @param row - 关联行数据
   */
  handleAdd: (data?: Record<string, any>, row?: Record<string, any>) => void;

  /**
   * 编辑数据
   * @param row - 行数据
   * @param params - 额外参数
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
   * @param api - 下载接口
   * @param fileName - 文件名
   */
  downloadFile: (api: () => Promise<Blob>, fileName: string) => Promise<void>;
}
