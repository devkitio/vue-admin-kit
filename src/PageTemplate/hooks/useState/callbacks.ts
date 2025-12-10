/*
 * @Date: 2025-11-25 15:11:22
 * @LastEditTime: 2025-11-25 15:25:38
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/hooks/useState/callbacks.ts
 * @Description: useState 钩子回调函数构建
 */
import type {
  ParamsProvider,
  UseStateErrorContext,
  UseStateHandlers,
  UseStateSuccessContext,
} from "./types";

/**
 * 构建响应错误处理器回调函数
 *
 * @description 创建一个用于处理 API 响应错误的回调函数，
 * 当 API 返回错误响应时（如 code !== 200），调用此回调通知上层
 *
 * @param handlers - 事件处理器集合，包含 onError 回调
 * @param action - 触发错误的操作类型（如 'getData'、'delData' 等）
 * @param paramsProvider - 参数提供函数，用于获取当前请求参数
 * @returns 返回一个接收 message 和 response 的错误处理函数
 *
 * @example
 * ```ts
 * const errorHandler = buildResponseErrorHandler(
 *   handlers,
 *   'getData',
 *   () => pageData.params
 * );
 *
 * // 当 API 返回错误时调用
 * if (res.code !== 200) {
 *   errorHandler({ message: res.msg, response: res });
 * }
 * ```
 */
export const buildResponseErrorHandler =
  (
    handlers: UseStateHandlers,
    action: UseStateErrorContext["action"],
    paramsProvider: ParamsProvider
  ) =>
  ({ message, response }: { message: string; response: any }) => {
    handlers.onError?.({
      action,
      params: paramsProvider(),
      response,
      message,
    });
  };

/**
 * 从未知类型的错误中提取错误消息
 *
 * @description 智能提取错误消息，支持 Error 对象、字符串等类型
 *
 * @param error - 未知类型的错误对象
 * @returns 提取的错误消息字符串，无法提取时返回 undefined
 *
 * @example
 * ```ts
 * extractMessage(new Error('网络错误')); // '网络错误'
 * extractMessage('请求超时'); // '请求超时'
 * extractMessage({ code: 500 }); // undefined
 * ```
 */
const extractMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return undefined;
};

/**
 * 触发捕获的异常错误回调
 *
 * @description 当代码执行过程中捕获到异常时，调用此函数通知上层处理器
 *
 * @param handlers - 事件处理器集合，包含 onError 回调
 * @param action - 触发错误的操作类型
 * @param error - 捕获的原始错误对象
 * @param paramsProvider - 参数提供函数，用于获取当前请求参数
 *
 * @example
 * ```ts
 * try {
 *   await api.getData(params);
 * } catch (error) {
 *   emitCaughtError(handlers, 'getData', error, () => params);
 * }
 * ```
 */
export const emitCaughtError = (
  handlers: UseStateHandlers,
  action: UseStateErrorContext["action"],
  error: unknown,
  paramsProvider: ParamsProvider
) => {
  handlers.onError?.({
    action,
    params: paramsProvider(),
    error,
    message: extractMessage(error),
  });
};

/**
 * 触发操作成功回调
 *
 * @description 当 API 操作成功完成时，调用此函数通知上层处理器
 *
 * @param handlers - 事件处理器集合，包含 onSuccess 回调
 * @param action - 成功完成的操作类型
 * @param response - API 返回的响应数据
 * @param paramsProvider - 参数提供函数，用于获取当前请求参数
 *
 * @example
 * ```ts
 * const res = await api.addData(formData);
 * if (res.code === 200) {
 *   emitSuccess(handlers, 'addData', res, () => formData);
 * }
 * ```
 */
export const emitSuccess = (
  handlers: UseStateHandlers,
  action: UseStateSuccessContext["action"],
  response: any,
  paramsProvider: ParamsProvider
) => {
  handlers.onSuccess?.({
    action,
    params: paramsProvider(),
    response,
  });
};
