/*
 * @Date: 2025-11-25 15:11:57
 * @LastEditTime: 2025-11-25 15:26:00
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/hooks/useState/checkRes.ts
 * @Description: 响应结果检查逻辑
 */
import { ElMessage } from "element-plus";
import type { CheckResOptions } from "./types";

// 检查响应结果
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
