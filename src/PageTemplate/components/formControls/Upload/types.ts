export interface UploadConfig {
  bizType: string;
  label: string;
  required?: boolean;
  limit?: number;
  accept?: string;
  compress?: boolean;
  maxSize?: number;
  span?: number;
  multiple?: boolean;
  data?: Record<string, any>;
  onPreview?: (...args: any[]) => void;
  onRemove?: (...args: any[]) => void;
  onSuccess?: (...args: any[]) => void;
  onError?: (...args: any[]) => void;
  onProgress?: (...args: any[]) => void;
  onChange?: (...args: any[]) => void;
  onExceed?: (...args: any[]) => void;
  disabled?: boolean;
  listType?: "text" | "picture" | "picture-card";
}
export interface FileItem {
  uid?: string | number;
  name: string;
  originalName: string;
  ossId: string;
  status?: "ready" | "pending" | "success";
  raw: File;
  bizType: string;
  size: string;
  type: string;
  url: string;
  percentage?: number;
  response?: unknown;
  preview?: string;
  thumbUrl?: string;
}

export interface UploadDialogState {
  visible: boolean;
  title: string;
  currentItem: UploadConfig | null;
}

export interface UploadProps {
  labelWidth: string;
  modelValue?: Record<string, FileItem[]>;
  item: {
    uploadConfigList: UploadConfig[];
  };
  labelPosition?: "top" | "left" | "right";
}
