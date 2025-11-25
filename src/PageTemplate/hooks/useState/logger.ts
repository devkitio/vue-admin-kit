/*
 * @Date: 2025-11-25 15:11:13
 * @LastEditTime: 2025-11-25 15:26:58
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/hooks/useState/logger.ts
 * @Description: 日志记录器解析逻辑
 */
import type { Logger } from "./types";

const defaultLogger: Required<Logger> = {
  info: (message, payload) => console.info(message, payload ?? ""),
  warn: (message, payload) => console.warn(message, payload ?? ""),
  error: (message, payload) => console.error(message, payload ?? ""),
};

export const resolveLogger = (custom?: Logger): Required<Logger> => ({
  info: custom?.info ?? defaultLogger.info,
  warn: custom?.warn ?? defaultLogger.warn,
  error: custom?.error ?? defaultLogger.error,
});
