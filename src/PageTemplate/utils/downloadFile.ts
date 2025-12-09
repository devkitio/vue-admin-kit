/*
 * @Date: 2025-11-05 13:24:38
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/utils/downloadFile.ts
 * @Description: 下载文件方法
 */

import dayjs from "dayjs";
import { ElLoading, ElMessage } from "element-plus";

/**
 * 下载文件通用方法
 *
 * 功能：
 * - 调用下载接口获取文件 Blob 数据
 * - 使用 FileSaver 保存文件，支持自定义文件名
 *
 * 使用示例：
 * ```ts
 * await downloadFile(api.downloadTemplate, '导入模板');
 * await downloadFile(()=>api.downloadTemplate(params), '导入模板');
 * ```
 *
 * @param api 下载接口方法，返回值为文件的 Blob 数据
 * @param fileName 保存的文件名，含扩展名
 * @param fileType 文件类型扩展名，默认为 'xlsx'
 * @returns Promise<void>
 */
export async function downloadFile(
  api: () => Promise<Blob>,
  fileName: string,
  fileType = "xlsx"
): Promise<void> {
  const loading = ElLoading.service({
    lock: true,
    text: "导入模板下载中...",
    background: "rgba(0, 0, 0, 0.7)",
  });
  try {
    const res = await api();
    const link = document.createElement("a");
    link.href = window.URL.createObjectURL(res);
    link.download =
      fileName + "_" + dayjs().format("YYYY-MM-DD_HH-mm") + "." + fileType;
    link.click();
    window.URL.revokeObjectURL(link.href);
    ElMessage.success("文件下载成功");
  } catch (e) {
    console.log(e);
    ElMessage.error("文件下载失败");
    console.log("下载失败");
  } finally {
    loading.close();
  }
}
