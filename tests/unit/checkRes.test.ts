import { describe, it, expect, vi } from "vitest";
import { checkRes } from "@/shared/utils/checkRes";
import { ElMessage } from "element-plus";

// Mock ElMessage
vi.mock("element-plus", () => ({
  ElMessage: {
    error: vi.fn(),
  },
}));

describe("checkRes", () => {
  const logger = { error: vi.fn() };
  
  it("应通过成功的标准响应", () => {
    const res = { code: 200, data: "ok" };
    expect(checkRes(res, { logger })).toBe(true);
  });

  it("应拒绝失败的标准响应并记录错误", () => {
    const res = { code: 500, msg: "Server Error" };
    expect(checkRes(res, { logger })).toBe(false);
    expect(ElMessage.error).toHaveBeenCalledWith("Server Error");
    expect(logger.error).toHaveBeenCalledWith("Server Error", res);
  });

  it("应通过成功的元组响应", () => {
    const res = [null, { data: "ok" }];
    expect(checkRes(res as any, { logger })).toBe(true);
  });

  it("应拒绝失败的元组响应并记录错误", () => {
    const err = { message: "Network Error" };
    const res = [err, null];
    expect(checkRes(res as any, { logger })).toBe(false);
    expect(ElMessage.error).toHaveBeenCalledWith("Network Error");
    expect(logger.error).toHaveBeenCalledWith("Network Error", err);
  });

  it("应支持自定义 validator", () => {
    const res = { code: 200, data: { status: "fail" } };
    const validator = (r: any) => r.data.status === "success";
    
    expect(checkRes(res, { logger, validator })).toBe(false);
    expect(ElMessage.error).toHaveBeenCalledWith("数据结构校验失败");
  });
  
  it("validator 抛出异常时应捕获", () => {
    const res = { code: 200 };
    const validator = () => { throw new Error("Validation Crash"); };
    
    expect(checkRes(res, { logger, validator })).toBe(false);
    expect(ElMessage.error).toHaveBeenCalledWith("Validation Crash");
  });

  it("应触发 onError 回调", () => {
    const res = { code: 500, msg: "Error" };
    const onError = vi.fn();
    
    checkRes(res, { logger, onError });
    expect(onError).toHaveBeenCalledWith({ message: "Error", response: res });
  });
});
