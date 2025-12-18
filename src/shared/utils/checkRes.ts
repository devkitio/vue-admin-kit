/**
 * @file 响应结果校验逻辑
 * @description 适配响应格式
 * @module shared/utils/checkRes
 */

import { ElMessage } from "element-plus";
import type { CheckResOptions } from "@/types";

/**
 * 检查 API 响应是否成功
 *
 * @description 统一校验 API 响应结果，支持两种响应格式：
 * - 标准格式：`{ code: number, msg?: string, data?: any }`
 * - 元组格式：`[error, data]`（常见于 await-to-js 风格）
 *
 * 校验失败时会自动显示错误提示并记录日志
 *
 * @param res - API 响应对象或元组
 * @param options - 校验选项
 * @param options.logger - 日志记录器，需包含 error 方法
 * @param options.onError - 可选的错误回调函数
 * @returns 响应是否成功（code === 200 或无错误）
 *
 * @example
 * ```typescript
 * // 标准格式
 * const res = await api.getData();
 * if (checkRes(res, { logger: console })) {
 *   // 处理成功响应
 *   console.log(res.data);
 * }
 *
 * // 元组格式
 * const [err, data] = await api.getData();
 * if (checkRes([err, data], { logger: console })) {
 *   // 处理成功响应
 *   console.log(data);
 * }
 *
 * // 带错误回调
 * checkRes(res, {
 *   logger: console,
 *   onError: ({ message }) => {
 *     // 自定义错误处理
 *   }
 * });
 * ```
 */
export const checkRes = (
  res: { code: number; msg?: string } | [any, any],
  options: CheckResOptions
): boolean => {
  // 适配元组响应格式：[error, data]
  if (Array.isArray(res)) {
    const [err] = res;
    if (!err) {
      return true;
    }
    const message = err?.message || err?.msg || "请求失败";
    ElMessage.error(message);
    options.logger.error(message, err);
    options.onError?.({ message, response: err });
    return false;
  }

  // 适配标准响应格式：{ code, msg, data }
  if (res.code !== 200) {
    const message = res.msg || "请求失败";
    ElMessage.error(message);
    options.logger.error(message, res);
    options.onError?.({ message, response: res });
    return false;
  }

  // 执行自定义数据校验
  if (options.validator) {
    try {
      const isValid = options.validator(res);
      if (isValid === false) {
        const message = "数据结构校验失败";
        ElMessage.error(message);
        options.logger.error(message, res);
        options.onError?.({ message, response: res });
        return false;
      }
    } catch (e: any) {
      const message = e.message || "数据校验异常";
      ElMessage.error(message);
      options.logger.error(message, e);
      options.onError?.({ message, response: res });
      return false;
    }
  }

  return true;
};
