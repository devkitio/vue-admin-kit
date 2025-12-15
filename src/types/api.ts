/**
 * @file API 接口类型定义
 * @description 定义组件库需要的 API 接口类型
 * @module types/api
 */

// ============================================================
// 通用响应类型
// ============================================================

/**
 * 通用 API 响应类型
 * @template T - 响应数据类型
 */
export interface ApiResponse<T = any> {
  /** 响应状态码，200 表示成功 */
  code: number;
  /** 响应消息 */
  msg?: string;
  /** 响应数据 */
  data?: T;
}

// ============================================================
// OSS 文件操作
// ============================================================

/**
 * OSS 文件上传结果
 */
export interface OssUploadResult {
  /** 文件访问 URL */
  url: string;
  /** 文件名 */
  fileName: string;
  /** OSS 文件 ID */
  ossId?: string | number;
  /** 其他扩展字段 */
  [key: string]: any;
}

/**
 * OSS 文件操作 API 接口
 */
export interface OssApi {
  /** 上传文件到 OSS */
  uploadOSS(file: File | FormData): Promise<OssUploadResult>;
  /** 删除 OSS 文件 */
  deleteOSS(ossId: string | number): Promise<ApiResponse>;
}

/**
 * 组件库所需的完整 API 配置
 */
export interface ComponentLibraryApis {
  oss?: OssApi;
}

// ============================================================
// 默认实现
// ============================================================

/**
 * 默认的 OSS API 实现（占位符）
 */
export const defaultOssApi: OssApi = {
  async uploadOSS(file: File | FormData): Promise<OssUploadResult> {
    console.warn(
      "[vue-admin-kit] 请通过 setupPageTemplate 提供真实的 uploadOSS 实现"
    );
    const actualFile =
      file instanceof FormData ? (file.get("file") as File) : file;
    return {
      url: actualFile ? URL.createObjectURL(actualFile) : "",
      fileName: actualFile ? actualFile.name : "unknown",
    };
  },

  async deleteOSS(_ossId: string | number): Promise<ApiResponse> {
    console.warn(
      "[vue-admin-kit] 请通过 setupPageTemplate 提供真实的 deleteOSS 实现"
    );
    return { code: 200, msg: "删除成功" };
  },
};
