/**
 * @file 响应结果校验逻辑
 * @description 适配响应格式
 * @module shared/utils/checkRes
 */

import { ElMessage } from "element-plus";
import type { CheckResOptions } from "@/types";

/**
 * 检查 API 响应是否成功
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

  return true;
};
