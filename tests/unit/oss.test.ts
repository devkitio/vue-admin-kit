import { describe, it, expect, vi, beforeEach } from "vitest";
import { defaultOssApi } from "@/shared/utils/oss";

// Mock URL.createObjectURL
const mockCreateObjectURL = vi.fn(() => "blob:mock-url");
vi.stubGlobal("URL", {
  ...URL,
  createObjectURL: mockCreateObjectURL,
});

describe("defaultOssApi", () => {
  beforeEach(() => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    mockCreateObjectURL.mockClear();
  });

  describe("uploadOSS", () => {
    it("应返回 blob URL 和文件名", async () => {
      const file = new File(["test content"], "test.txt", {
        type: "text/plain",
      });

      const result = await defaultOssApi.uploadOSS(file);

      expect(result.url).toBe("blob:mock-url");
      expect(result.fileName).toBe("test.txt");
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining(
          "请通过 setupPageTemplate 提供真实的 uploadOSS 实现"
        )
      );
    });

    it("应支持 FormData 格式", async () => {
      const file = new File(["test content"], "upload.pdf", {
        type: "application/pdf",
      });
      const formData = new FormData();
      formData.append("file", file);

      const result = await defaultOssApi.uploadOSS(formData);

      expect(result.url).toBe("blob:mock-url");
      expect(result.fileName).toBe("upload.pdf");
    });

    it("FormData 中无文件时应返回空值", async () => {
      const formData = new FormData();

      const result = await defaultOssApi.uploadOSS(formData);

      expect(result.url).toBe("");
      expect(result.fileName).toBe("unknown");
    });
  });

  describe("deleteOSS", () => {
    it("应返回成功响应", async () => {
      const result = await defaultOssApi.deleteOSS("123");

      expect(result.code).toBe(200);
      expect(result.msg).toBe("删除成功");
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining(
          "请通过 setupPageTemplate 提供真实的 deleteOSS 实现"
        )
      );
    });

    it("应支持数字类型 ossId", async () => {
      const result = await defaultOssApi.deleteOSS(456);

      expect(result.code).toBe(200);
    });
  });
});
