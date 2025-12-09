/*
 * @Date: 2025-11-05 11:33:11
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/utils/importFile.ts
 * @Description: 导入文件方法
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
  const file = await handleFileChangeExcel();
  if (!file) return;
  const loading = ElLoading.service({
    lock: true,
    text: "导入中...",
    background: "rgba(0, 0, 0, 0.7)",
  });
  try {
    const formData = new FormData();
    formData.append("file", file);
    const res = await importApi(formData);
    ElMessage.success(`${res.msg}`);
    getData();
  } catch (e: any) {
    console.log(e);
    if (downloadErrorFileApi) {
      const errorFile = await downloadErrorFileApi(e.data.data);
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(errorFile);
      link.download =
        errorFileName + "_" + dayjs().format("YYYY-MM-DD_HH-mm") + ".xlsx";
      link.click();
      window.URL.revokeObjectURL(link.href);
      ElMessage.error("导入失败，已下载错误详情文件");
    } else {
      ElMessage.error("导入失败");
    }
  } finally {
    loading.close();
  }
}
