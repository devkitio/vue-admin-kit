/*
 * PageTemplate 对外暴露的实例方法类型
 */
export interface PageTemplateExposed {
  /**
   * 导入文件：选择 Excel → 上传 → 刷新列表；失败自动下载错误明细
   * @see import('../utils/importFile').importFile
   */
  importFile: typeof import("../utils/importFile").importFile;
  /**
   * 新增：打开表单抽屉并应用默认值
   * @param data 可选的初始表单数据
   * @param row 可选的行数据，用于动态标题等场景
   */
  handleAdd: (data?: Record<string, any>, row?: Record<string, any>) => void;
  /**
   * 编辑：拉取详情并填充表单
   * @param row 行数据或主键
   * @param params 额外的参数
   */
  handleEdit: (row: any, params?: Record<string, any>) => Promise<void>;
  /**
   * 详情：打开详情弹窗
   */
  handleDetail: (row: any) => Promise<void>;
  /**
   * 删除：支持单条与批量删除并自动刷新
   */
  handleDelete: (ids: any[]) => Promise<void>;
  /** 搜索：触发查询 */
  handleSearch: () => void;
  /** 重置：重置搜索条件并重新查询 */
  handleReset: () => void;
  /**
   * 下载文件：调用下载接口获取 Blob 并保存到本地
   * @see import('../utils/downloadFile').downloadFile
   */
  downloadFile: typeof import("../utils/downloadFile").downloadFile;
}
