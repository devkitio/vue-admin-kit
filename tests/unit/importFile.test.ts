import { describe, it, expect, vi, beforeEach } from "vitest";
import { importFile } from "@/components/PageTemplate/utils/importFile";
import { handleFileChangeExcel } from "@/shared/utils/fileSelection";
import { ElLoading, ElMessage } from "element-plus";

// Mock dependencies
vi.mock("@/shared/utils/fileSelection", () => ({
  handleFileChangeExcel: vi.fn(),
}));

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

describe("importFile", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    document.createElement = vi.fn().mockReturnValue({
      click: vi.fn(),
      href: "",
      download: "",
    });
  });

  it("用户取消选择文件时不应执行导入", async () => {
    (handleFileChangeExcel as any).mockResolvedValue(null);
    const importApi = vi.fn();
    const getData = vi.fn();

    await importFile(importApi, getData);

    expect(ElLoading.service).not.toHaveBeenCalled();
    expect(importApi).not.toHaveBeenCalled();
  });

  it("导入成功后应刷新数据", async () => {
    const file = new File([""], "test.xlsx");
    (handleFileChangeExcel as any).mockResolvedValue(file);
    const importApi = vi.fn().mockResolvedValue({ msg: "Success" });
    const getData = vi.fn();

    await importFile(importApi, getData);

    expect(ElLoading.service).toHaveBeenCalled();
    expect(importApi).toHaveBeenCalledWith(expect.any(FormData));
    expect(ElMessage.success).toHaveBeenCalledWith("Success");
    expect(getData).toHaveBeenCalled();
    
    // Check loading closed
    const loading = (ElLoading.service as any).mock.results[0].value;
    expect(loading.close).toHaveBeenCalled();
  });

  it("导入失败且有错误下载接口时应下载错误文件", async () => {
    const file = new File([""], "test.xlsx");
    (handleFileChangeExcel as any).mockResolvedValue(file);
    // 模拟后端返回错误 ID
    const errorId = "err-123";
    const importApi = vi.fn().mockRejectedValue({ data: { data: errorId } });
    const downloadErrorFileApi = vi.fn().mockResolvedValue(new Blob(["error log"]));
    const getData = vi.fn();

    await importFile(importApi, getData, downloadErrorFileApi);

    expect(downloadErrorFileApi).toHaveBeenCalledWith(errorId);
    expect(ElMessage.error).toHaveBeenCalledWith("导入失败，已下载错误详情文件");
    
    // Verify download triggered
    const link = (document.createElement as any).mock.results[0].value;
    expect(link.download).toMatch(/导入失败详情_\d{4}-\d{2}-\d{2}_\d{2}-\d{2}\.xlsx/);
    expect(link.click).toHaveBeenCalled();
  });

  it("导入失败且无错误下载接口时应仅显示错误", async () => {
    const file = new File([""], "test.xlsx");
    (handleFileChangeExcel as any).mockResolvedValue(file);
    const importApi = vi.fn().mockRejectedValue(new Error("Fail"));
    const getData = vi.fn();

    await importFile(importApi, getData); // No download api

    expect(ElMessage.error).toHaveBeenCalledWith("导入失败");
  });
});
