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

// 构建响应错误处理器回调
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

// 提取错误消息
const extractMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "string") {
    return error;
  }
  return undefined;
};

// 触发错误回调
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

// 触发成功回调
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
