/*
 * @Date: 2025-11-25 15:11:57
 * @LastEditTime: 2025-11-25 15:26:00
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/hooks/useState/checkRes.ts
 * @Description: 响应结果检查逻辑
 */
import { ElMessage } from "element-plus";
import type { CheckResOptions } from "./types";

/**
 * 检查 API 响应结果是否成功
 *
 * @description 统一的响应结果检查函数，用于判断 API 请求是否成功。
 * 当响应码不为 200 时，自动显示错误提示、记录日志并触发错误回调
 *
 * @param res - API 响应对象
 * @param res.code - 响应状态码，200 表示成功
 * @param res.msg - 可选的响应消息，失败时作为错误提示
 * @param options - 检查选项
 * @param options.logger - 日志记录器，用于记录错误日志
 * @param options.onError - 可选的错误回调函数
 * @returns 响应成功返回 true，失败返回 false
 *
 * @example
 * ```ts
 * const res = await api.getData(params);
 *
 * // 基本用法
 * if (!checkRes(res, { logger })) {
 *   return; // 请求失败，已自动显示错误提示
 * }
 *
 * // 带错误回调
 * const success = checkRes(res, {
 *   logger,
 *   onError: ({ message, response }) => {
 *     console.error('请求失败:', message);
 *   }
 * });
 *
 * if (success) {
 *   // 处理成功响应
 *   handleData(res.data);
 * }
 * ```
 */
export const checkRes = (
  res: { code: number; msg?: string },
  options: CheckResOptions
) => {
  if (res.code !== 200) {
    const message = res.msg || "请求失败";
    ElMessage.error(message);
    options.logger.error(message, res);
    options.onError?.({ message, response: res });
    return false;
  }
  return true;
};
