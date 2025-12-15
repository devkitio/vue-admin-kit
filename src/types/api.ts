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
 * @description 标准化的 API 响应结构
 * @template T - 响应数据类型
 */
export interface ApiResponse<T = any> {
  code: number; // 响应状态码，200 表示成功
  msg?: string; // 响应消息
  data?: T; // 响应数据
}

// ============================================================
// OSS 文件操作
// ============================================================

/**
 * OSS 文件上传结果
 * @description 文件上传成功后返回的数据结构
 */
export interface OssUploadResult {
  url: string; // 文件访问 URL
  fileName: string; // 文件名
  ossId?: string | number; // OSS 文件 ID
  [key: string]: any; // 其他扩展字段
}

/**
 * OSS 文件操作 API 接口
 * @description 定义 OSS 文件上传和删除的方法
 */
export interface OssApi {
  uploadOSS(file: File | FormData): Promise<OssUploadResult>; // 上传文件到 OSS
  deleteOSS(ossId: string | number): Promise<ApiResponse>; // 删除 OSS 文件
}

/**
 * 组件库所需的完整 API 配置
 * @description 组件库依赖的外部 API 集合
 */
export interface ComponentLibraryApis {
  oss?: OssApi; // OSS 文件操作 API
}

// ============================================================
// 默认实现
// ============================================================

/**
 * 默认的 OSS API 实现（占位符）
 * @description 当未配置真实 API 时使用的默认实现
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
