/*
 * 组件库需要的 API 接口类型定义
 * 使用组件库时，宿主项目需要提供这些 API 实现
 */

/**
 * 通用 API 响应类型
 */
export interface ApiResponse<T = any> {
  code: number;
  msg?: string;
  data?: T;
}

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
   * @param file 文件对象或表单数据
   * @returns Promise<OssUploadResult>
   */
  uploadOSS(file: File | FormData): Promise<OssUploadResult>;

  /**
   * 删除 OSS 文件
   * @param ossId OSS 文件 ID
   * @returns Promise<ApiResponse>
   */
  deleteOSS(ossId: string | number): Promise<ApiResponse>;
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
  async uploadOSS(file: File | FormData): Promise<OssUploadResult> {
    console.warn("请提供真实的 uploadOSS 实现");
    const actualFile =
      file instanceof FormData ? (file.get("file") as File) : file;
    return {
      url: actualFile ? URL.createObjectURL(actualFile) : "",
      fileName: actualFile ? actualFile.name : "unknown",
    };
  },

  async deleteOSS(_ossId: string | number): Promise<ApiResponse> {
    console.warn("请提供真实的 deleteOSS 实现");
    return { code: 200, msg: "删除成功" };
  },
};
