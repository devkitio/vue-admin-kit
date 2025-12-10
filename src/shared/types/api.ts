/**
 * @file API 接口类型定义
 * @description 定义组件库需要的 API 接口类型
 *
 * 使用组件库时，宿主项目需要通过 setupPageTemplate 提供这些 API 实现
 *
 * @example
 * setupPageTemplate({
 *   dependencies: {
 *     oss: {
 *       uploadOSS: myUploadFunction,
 *       deleteOSS: myDeleteFunction
 *     }
 *   }
 * });
 */

// ============================================================
// 通用类型
// ============================================================

/**
 * 通用 API 响应类型
 * @description 标准的 API 响应格式
 *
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
 * @description Upload 和 UploadCard 组件上传成功后的返回数据格式
 */
export interface OssUploadResult {
  /** 文件访问 URL */
  url: string;
  /** 文件名 */
  fileName: string;
  /** OSS 文件 ID（用于删除） */
  ossId?: string | number;
  /** 其他扩展字段 */
  [key: string]: any;
}

/**
 * OSS 文件操作 API 接口
 * @description Upload 和 UploadCard 组件需要的文件操作 API
 *
 * @example
 * ```typescript
 * const ossApi: OssApi = {
 *   uploadOSS: async (file) => {
 *     const formData = file instanceof FormData ? file : (() => {
 *       const fd = new FormData();
 *       fd.append('file', file);
 *       return fd;
 *     })();
 *     const res = await uploadFile(formData);
 *     return {
 *       url: res.data.url,
 *       fileName: res.data.fileName,
 *       ossId: res.data.ossId
 *     };
 *   },
 *   deleteOSS: async (ossId) => {
 *     return await deleteFile(ossId);
 *   }
 * };
 * ```
 */
export interface OssApi {
  /**
   * 上传文件到 OSS
   *
   * @param file - 文件对象或 FormData
   * @returns 上传结果，必须包含 url 和 fileName
   *
   * @example
   * ```typescript
   * const result = await ossApi.uploadOSS(file);
   * console.log(result.url);      // 文件访问地址
   * console.log(result.fileName); // 文件名
   * console.log(result.ossId);    // 文件 ID（用于删除）
   * ```
   */
  uploadOSS(file: File | FormData): Promise<OssUploadResult>;

  /**
   * 删除 OSS 文件
   *
   * @param ossId - OSS 文件 ID
   * @returns API 响应，code 为 200 表示成功
   *
   * @example
   * ```typescript
   * const result = await ossApi.deleteOSS('123');
   * if (result.code === 200) {
   *   console.log('删除成功');
   * }
   * ```
   */
  deleteOSS(ossId: string | number): Promise<ApiResponse>;
}

// ============================================================
// 组件库 API 配置
// ============================================================

/**
 * 组件库所需的完整 API 配置
 * @description 汇总所有组件需要的 API 接口
 */
export interface ComponentLibraryApis {
  /** OSS 文件操作 API */
  oss?: OssApi;
}

// ============================================================
// 默认实现
// ============================================================

/**
 * 默认的 OSS API 实现（占位符）
 *
 * @description 当未配置真实 API 时使用的默认实现
 * 会在控制台输出警告，提醒开发者配置真实的 API
 *
 * @remarks
 * 实际使用时必须通过 setupPageTemplate 提供真实的 API 实现
 */
export const defaultOssApi: OssApi = {
  /**
   * 默认上传实现（仅用于开发调试）
   * @param file - 文件对象或 FormData
   * @returns 模拟的上传结果
   */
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

  /**
   * 默认删除实现（仅用于开发调试）
   * @param _ossId - OSS 文件 ID（未使用）
   * @returns 模拟的删除结果
   */
  async deleteOSS(_ossId: string | number): Promise<ApiResponse> {
    console.warn(
      "[vue-admin-kit] 请通过 setupPageTemplate 提供真实的 deleteOSS 实现"
    );
    return { code: 200, msg: "删除成功" };
  },
};
