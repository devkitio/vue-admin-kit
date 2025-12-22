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
  /**
   * 上传文件到 OSS
   * @param file - 要上传的文件或 FormData
   * @returns 上传结果
   */
  uploadOSS(file: File | FormData): Promise<OssUploadResult>;
  /**
   * 删除 OSS 文件
   * @param ossId - OSS 文件 ID
   * @returns API 响应
   */
  deleteOSS(ossId: string | number): Promise<ApiResponse>;
}

/**
 * 组件库所需的完整 API 配置
 * @description 组件库依赖的外部 API 集合
 */
export interface ComponentLibraryApis {
  oss?: OssApi; // OSS 文件操作 API
}
