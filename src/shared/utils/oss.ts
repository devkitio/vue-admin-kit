/**
 * @file OSS 相关工具/默认实现
 * @description 提供 OSS 相关的默认实现
 */

import type { OssApi, OssUploadResult, ApiResponse } from "@/types";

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
