/*
 * 组件库需要的 API 接口类型定义
 * 使用组件库时，宿主项目需要提供这些 API 实现
 */

/**
 * OSS 文件上传 API
 * Upload 和 UploadCard 组件需要
 */
export interface OssUploadResult {
  url: string;
  fileName: string;
  ossId?: string | number;
  [key: string]: any;
}

export interface OssApi {
  /**
   * 上传文件到 OSS
   * @param file 文件对象
   * @returns Promise<OssUploadResult>
   */
  uploadOss(file: File): Promise<OssUploadResult>;

  /**
   * 删除 OSS 文件
   * @param ossId OSS 文件 ID
   * @returns Promise<void>
   */
  delOss(ossId: string | number): Promise<void>;
}

/**
 * 组件库所需的完整 API 配置
 */
export interface ComponentLibraryApis {
  oss?: OssApi;
}

/**
 * 默认的 OSS API 实现（占位符）
 * 实际使用时需要替换为真实的 API
 */
export const defaultOssApi: OssApi = {
  async uploadOss(file: File): Promise<OssUploadResult> {
    console.warn("请提供真实的 uploadOss 实现");
    return {
      url: URL.createObjectURL(file),
      fileName: file.name,
    };
  },

  async delOss(ossId: string | number): Promise<void> {
    console.warn("请提供真实的 delOss 实现");
  },
};
