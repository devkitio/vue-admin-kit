/*
 * @Date: 2025-11-25 15:11:13
 * @LastEditTime: 2025-11-25 15:26:58
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/hooks/useState/logger.ts
 * @Description: 日志记录器解析逻辑
 */
import type { Logger } from "@/types";

/**
 * 默认日志记录器
 *
 * @description 提供 info、warn、error 三个级别的日志输出方法，
 * 内部使用 console 对应方法实现
 *
 * @example
 * ```ts
 * defaultLogger.info('操作成功', { id: 1 });
 * defaultLogger.warn('警告信息');
 * defaultLogger.error('错误信息', error);
 * ```
 */
const defaultLogger: Required<Logger> = {
  /** 输出信息级别日志 */
  info: (message, payload) => console.info(message, payload ?? ""),
  /** 输出警告级别日志 */
  warn: (message, payload) => console.warn(message, payload ?? ""),
  /** 输出错误级别日志 */
  error: (message, payload) => console.error(message, payload ?? ""),
};

/**
 * 解析并合并自定义日志记录器
 *
 * @description 将用户提供的自定义日志记录器与默认日志记录器合并，
 * 未提供的方法将使用默认实现
 *
 * @param custom - 可选的自定义日志记录器，可只实现部分方法
 * @returns 完整的日志记录器对象，包含 info、warn、error 三个方法
 *
 * @example
 * ```ts
 * // 使用默认日志记录器
 * const logger = resolveLogger();
 *
 * // 自定义 error 方法，其他使用默认
 * const logger = resolveLogger({
 *   error: (msg, payload) => myErrorHandler(msg, payload)
 * });
 *
 * // 完全自定义
 * const logger = resolveLogger({
 *   info: (msg) => myLogger.info(msg),
 *   warn: (msg) => myLogger.warn(msg),
 *   error: (msg) => myLogger.error(msg)
 * });
 * ```
 */
export const resolveLogger = (custom?: Logger): Required<Logger> => ({
  info: custom?.info ?? defaultLogger.info,
  warn: custom?.warn ?? defaultLogger.warn,
  error: custom?.error ?? defaultLogger.error,
});
