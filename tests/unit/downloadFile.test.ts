import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { downloadFile } from "@/components/PageTemplate/utils/downloadFile";
import { ElLoading, ElMessage } from "element-plus";

// Mock Element Plus
vi.mock("element-plus", () => ({
  ElLoading: {
    service: vi.fn().mockReturnValue({ close: vi.fn() }),
  },
  ElMessage: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock URL
global.URL.createObjectURL = vi.fn(() => "blob:url");
global.URL.revokeObjectURL = vi.fn();

describe("downloadFile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock DOM createElement
    document.createElement = vi.fn().mockReturnValue({
      click: vi.fn(),
      href: "",
      download: "",
    });
  });

  it("下载成功时应创建链接并点击", async () => {
    const api = vi.fn().mockResolvedValue(new Blob(["content"]));
    
    await downloadFile(api, "test-file", "txt");

    expect(ElLoading.service).toHaveBeenCalled();
    expect(api).toHaveBeenCalled();
    expect(document.createElement).toHaveBeenCalledWith("a");
    // 验证文件名包含时间戳 (模糊匹配)
    const link = (document.createElement as any).mock.results[0].value;
    expect(link.download).toMatch(/test-file_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}\.txt/);
    expect(link.click).toHaveBeenCalled();
    expect(ElMessage.success).toHaveBeenCalled();
    
    // 验证 Loading 关闭
    const loadingInstance = (ElLoading.service as any).mock.results[0].value;
    expect(loadingInstance.close).toHaveBeenCalled();
  });

  it("下载失败时应显示错误消息并关闭 Loading", async () => {
    const api = vi.fn().mockRejectedValue(new Error("Network Error"));
    
    await downloadFile(api, "fail", "txt");

    expect(ElMessage.error).toHaveBeenCalledWith("文件下载失败");
    const loadingInstance = (ElLoading.service as any).mock.results[0].value;
    expect(loadingInstance.close).toHaveBeenCalled();
  });
});
