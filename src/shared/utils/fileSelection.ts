/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/utils/fileSelection.ts
 * @Description: 文件选择工具函数
 */

/**
 * 选取 Excel 文件
 *
 * @description 打开文件选择对话框，让用户选择 Excel 文件（.xls 或 .xlsx）。
 * 使用 Promise 封装，支持 async/await 语法
 *
 * @returns Promise<File | null> 选中的文件对象，取消选择时返回 null
 *
 * @example
 * ```ts
 * // 选择 Excel 文件
 * const file = await handleFileChangeExcel();
 *
 * if (file) {
 *   // 处理文件
 *   const formData = new FormData();
 *   formData.append('file', file);
 *   await uploadApi(formData);
 * }
 * ```
 */
export async function handleFileChangeExcel(): Promise<File | null> {
  const input = document.createElement("input");
  input.type = "file";
  input.accept =
    ".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

  const filePromise: Promise<File | null> = new Promise((resolve) => {
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        resolve(file);
      } else {
        resolve(null);
      }
    };
    input.oncancel = () => {
      resolve(null);
    };
  });

  input.click();

  try {
    const file = await filePromise;
    return file;
  } finally {
    input.remove();
  }
}
