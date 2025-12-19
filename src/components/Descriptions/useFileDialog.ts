import { ref, type Ref } from "vue";
import type { FileItem } from "./types";

/** 图片扩展名 */
const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".bmp", ".webp"];

/** useFileDialog 返回类型 */
export interface UseFileDialogReturn {
  fileList: Ref<FileItem[]>;
  visible: Ref<boolean>;
  closeDialog: () => void;
  getFilesByKey: (key: string, data: Record<string, unknown>) => FileItem[];
  showFileDialog: (key: string, data: Record<string, unknown>) => void;
  isPreviewableImage: (fileName?: string) => boolean;
  handleDownload: (row: FileItem) => void;
  getFileLinkLabel: (key: string, data: Record<string, unknown>) => string;
}

/** 文件弹窗管理 Hook */
export function useFileDialog(): UseFileDialogReturn {
  const fileList = ref<FileItem[]>([]);
  const visible = ref(false);

  /** 关闭文件弹窗 */
  const closeDialog = () => {
    visible.value = false;
    fileList.value = [];
  };

  /** 根据字段获取文件列表 */
  const getFilesByKey = (
    key: string,
    data: Record<string, unknown>
  ): FileItem[] => {
    const value = data[key];
    if (Array.isArray(value)) {
      return value as FileItem[];
    }
    return [];
  };

  /** 打开文件弹窗 */
  const showFileDialog = (key: string, data: Record<string, unknown>) => {
    const files = getFilesByKey(key, data);
    if (files.length === 0) {
      closeDialog();
      return;
    }

    fileList.value = files;
    visible.value = true;
  };

  /** 判断是否为可预览图片 */
  const isPreviewableImage = (fileName?: string): boolean => {
    if (!fileName) return false;
    const lowerName = fileName.toLowerCase();
    return IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  };

  /** 执行文件下载 */
  const handleDownload = (row: FileItem) => {
    if (typeof document === "undefined" || !row.url) return;

    const link = document.createElement("a");
    link.href = row.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    const fileName = row.originalName || row.name;
    if (fileName) {
      link.download = fileName;
    }

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /** 获取文件入口文案 */
  const getFileLinkLabel = (
    key: string,
    data: Record<string, unknown>
  ): string => {
    const files = getFilesByKey(key, data);
    return files.length > 0 ? `查看文件 (${files.length})` : "暂无文件";
  };

  return {
    fileList,
    visible,
    closeDialog,
    getFilesByKey,
    showFileDialog,
    isPreviewableImage,
    handleDownload,
    getFileLinkLabel,
  };
}
