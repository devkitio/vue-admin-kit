/**
 * @file 导入文件方法
 * @description 提供 Excel 文件导入的通用方法
 * @module PageTemplate/utils/importFile
 */

import { handleFileChangeExcel } from "@/shared/utils/fileSelection";
import dayjs from "dayjs";
import { ElLoading, ElMessage } from "element-plus";

/**
 * 导入文件通用方法（批量导入）
 *
 * 功能：
 * - 唤起 Excel 文件选择弹窗（受限于 `handleFileChangeExcel`）
 * - 调用导入接口上传文件
 * - 成功后触发列表刷新回调
 * - 失败时自动拉取并下载错误明细文件（名称带时间戳）
 *
 * 使用示例：
 * ```ts
 * pageTemplateRef.value.importFile(api.import, () => getData(api.list), api.downloadErrorFile, '导入失败详情');
 * ```
 *
 * @param importApi 导入接口方法，参数为包含文件的 `FormData`
 * @param getData 导入成功后的刷新回调（如：`() => getData(api.list)`）
 * @param downloadErrorFileApi 错误文件下载接口，参数为后端返回的错误文件标识
 * @param errorFileName 错误详情文件的基础名称（不含扩展名），默认：`导入失败详情`
 * @returns Promise<void>
 */
export async function importFile(
  importApi: (formData: FormData) => Promise<any>,
  getData: () => void,
  downloadErrorFileApi?: (errorId: any) => Promise<Blob>,
  errorFileName = "导入失败详情"
): Promise<void> {
  // 唤起文件选择弹窗
  const file = await handleFileChangeExcel();
  // 用户取消选择
  if (!file) return;

  // 显示加载遮罩
  const loading = ElLoading.service({
    lock: true,
    text: "导入中...",
    background: "rgba(0, 0, 0, 0.7)",
  });

  try {
    // 构建 FormData
    const formData = new FormData();
    formData.append("file", file);

    // 调用导入接口
    const res = await importApi(formData);
    ElMessage.success(`${res.msg}`);

    // 刷新列表数据
    getData();
  } catch (e: any) {
    console.error("导入文件失败:", e);

    // 有错误文件下载接口则下载错误详情
    if (downloadErrorFileApi) {
      // 获取错误文件
      const errorFile = await downloadErrorFileApi(e.data.data);
      // 创建下载链接
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(errorFile);
      // 设置文件名（带时间戳）
      link.download =
        errorFileName + "_" + dayjs().format("YYYY-MM-DD_HH-mm") + ".xlsx";
      // 触发下载
      link.click();
      // 释放 URL 对象
      window.URL.revokeObjectURL(link.href);
      ElMessage.error("导入失败，已下载错误详情文件");
    } else {
      ElMessage.error("导入失败");
    }
  } finally {
    // 关闭加载遮罩
    loading.close();
  }
}
