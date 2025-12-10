/**
 * @file PageTemplate 组件暴露的实例方法类型
 * @description 定义 PageTemplate 组件通过 ref 暴露给父组件的方法
 *
 * @example
 * ```typescript
 * import type { PageTemplateExposed } from 'vue-admin-kit';
 *
 * const pageTemplateRef = ref<PageTemplateExposed>();
 *
 * // 调用暴露的方法
 * pageTemplateRef.value?.handleAdd();
 * pageTemplateRef.value?.handleEdit(row);
 * pageTemplateRef.value?.handleDelete([id]);
 * ```
 */

/**
 * PageTemplate 组件暴露的实例方法
 * @description 通过 ref 获取 PageTemplate 实例后可调用的方法
 */
export interface PageTemplateExposed {
  /**
   * 导入文件
   *
   * @description 打开文件选择器，选择 Excel 文件后上传到服务器
   * 上传成功后自动刷新列表，失败时自动下载错误明细文件
   *
   * @param api - 导入接口函数
   * @param templateName - 模板文件名（用于下载模板）
   * @param successCallback - 导入成功后的回调函数
   *
   * @example
   * ```typescript
   * pageTemplateRef.value?.importFile(
   *   importUserApi,
   *   '用户导入模板.xlsx',
   *   () => console.log('导入成功')
   * );
   * ```
   *
   * @see import('../utils/importFile').importFile
   */
  importFile: typeof import("../utils/importFile").importFile;

  /**
   * 新增数据
   *
   * @description 打开表单抽屉/弹窗，进入新增模式
   * 可以传入初始数据预填充表单
   *
   * @param data - 可选的初始表单数据
   * @param row - 可选的行数据，用于动态标题等场景
   *
   * @example
   * ```typescript
   * // 基础用法
   * pageTemplateRef.value?.handleAdd();
   *
   * // 带初始数据
   * pageTemplateRef.value?.handleAdd({ status: '1', type: 'default' });
   *
   * // 带行数据（用于子表新增等场景）
   * pageTemplateRef.value?.handleAdd({ parentId: row.id }, row);
   * ```
   */
  handleAdd: (data?: Record<string, any>, row?: Record<string, any>) => void;

  /**
   * 编辑数据
   *
   * @description 根据行数据获取详情，然后打开表单抽屉/弹窗进入编辑模式
   * 会自动调用 api.detail 获取完整数据
   *
   * @param row - 行数据对象（需包含主键）
   * @param params - 额外的请求参数
   * @returns Promise<void>
   *
   * @example
   * ```typescript
   * // 基础用法
   * await pageTemplateRef.value?.handleEdit(row);
   *
   * // 带额外参数
   * await pageTemplateRef.value?.handleEdit(row, { includeDeleted: true });
   * ```
   */
  handleEdit: (row: any, params?: Record<string, any>) => Promise<void>;

  /**
   * 查看详情
   *
   * @description 根据行数据获取详情，然后打开详情弹窗
   * 会自动调用 api.detail 获取完整数据
   *
   * @param row - 行数据对象（需包含主键）
   * @returns Promise<void>
   *
   * @example
   * ```typescript
   * await pageTemplateRef.value?.handleDetail(row);
   * ```
   */
  handleDetail: (row: any) => Promise<void>;

  /**
   * 删除数据
   *
   * @description 删除指定的数据，支持单条和批量删除
   * 删除前会弹出确认框，删除成功后自动刷新列表
   *
   * @param ids - 要删除的 ID 数组
   * @returns Promise<void>
   *
   * @example
   * ```typescript
   * // 单条删除
   * await pageTemplateRef.value?.handleDelete([row.id]);
   *
   * // 批量删除
   * const selectedIds = selectedRows.map(row => row.id);
   * await pageTemplateRef.value?.handleDelete(selectedIds);
   * ```
   */
  handleDelete: (ids: any[]) => Promise<void>;

  /**
   * 执行搜索
   *
   * @description 触发列表查询，使用当前的搜索条件
   *
   * @example
   * ```typescript
   * pageTemplateRef.value?.handleSearch();
   * ```
   */
  handleSearch: () => void;

  /**
   * 重置搜索
   *
   * @description 重置所有搜索条件为初始值，然后重新查询
   *
   * @example
   * ```typescript
   * pageTemplateRef.value?.handleReset();
   * ```
   */
  handleReset: () => void;

  /**
   * 下载文件
   *
   * @description 调用下载接口获取文件 Blob，然后保存到本地
   * 支持 Excel、PDF 等各种文件类型
   *
   * @param api - 下载接口函数，返回 Blob 数据
   * @param fileName - 保存的文件名
   *
   * @example
   * ```typescript
   * // 导出 Excel
   * pageTemplateRef.value?.downloadFile(
   *   () => exportUserApi(searchParams),
   *   '用户列表.xlsx'
   * );
   *
   * // 下载模板
   * pageTemplateRef.value?.downloadFile(
   *   downloadTemplateApi,
   *   '导入模板.xlsx'
   * );
   * ```
   *
   * @see import('../utils/downloadFile').downloadFile
   */
  downloadFile: typeof import("../utils/downloadFile").downloadFile;
}
