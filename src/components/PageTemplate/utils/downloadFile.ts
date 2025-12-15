/**
 * @file 文件下载工具
 * @description 提供通用的文件下载功能
 *
 * 支持功能：
 * - 调用下载接口获取文件 Blob 数据
 * - 自动添加时间戳到文件名
 * - 显示下载进度遮罩
 * - 下载完成/失败提示
 *
 * @example
 * import { downloadFile } from 'vue-admin-kit';
 *
 * // 下载模板
 * await downloadFile(downloadTemplateApi, '导入模板');
 *
 * // 导出数据
 * await downloadFile(() => exportApi(params), '用户列表', 'xlsx');
 */

import dayjs from "dayjs";
import { ElLoading, ElMessage } from "element-plus";

/**
 * 下载文件通用方法
 *
 * @description 调用下载接口获取文件 Blob 数据，然后触发浏览器下载
 * 文件名会自动添加当前时间戳，格式为：{fileName}_{YYYY-MM-DD_HH-mm}.{fileType}
 *
 * @param api - 下载接口函数，返回 Promise<Blob>
 * @param fileName - 保存的文件名（不含扩展名）
 * @param fileType - 文件扩展名，默认为 'xlsx'
 * @returns Promise<void>
 *
 * @throws 下载失败时会显示错误提示，但不会抛出异常
 *
 * @example
 * ```typescript
 * // 基础用法 - 下载模板
 * await downloadFile(api.downloadTemplate, '导入模板');
 * // 下载文件名：导入模板_2025-12-10_14-30.xlsx
 *
 * // 带参数的下载
 * await downloadFile(
 *   () => api.exportUsers({ status: '1' }),
 *   '用户列表',
 *   'xlsx'
 * );
 *
 * // 下载 PDF
 * await downloadFile(
 *   () => api.downloadContract(contractId),
 *   '合同文件',
 *   'pdf'
 * );
 *
 * // 下载 ZIP
 * await downloadFile(
 *   () => api.downloadBatch(ids),
 *   '批量下载',
 *   'zip'
 * );
 * ```
 */
export async function downloadFile(
  api: () => Promise<Blob>,
  fileName: string,
  fileType = "xlsx"
): Promise<void> {
  // 显示加载遮罩
  const loading = ElLoading.service({
    lock: true,
    text: "文件下载中...",
    background: "rgba(0, 0, 0, 0.7)",
  });

  try {
    // 调用下载接口获取 Blob 数据
    const res = await api();

    // 创建下载链接
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(res);

    // 设置文件名（添加时间戳）
    link.download =
      fileName + "_" + dayjs().format("YYYY-MM-DD_HH-mm") + "." + fileType;

    // 触发下载
    link.click();

    // 释放 URL 对象
    window.URL.revokeObjectURL(link.href);

    // 显示成功提示
    ElMessage.success("文件下载成功");
  } catch (e) {
    // 记录错误日志
    console.error("[downloadFile] 下载失败:", e);

    // 显示错误提示
    ElMessage.error("文件下载失败");
  } finally {
    // 关闭加载遮罩
    loading.close();
  }
}
