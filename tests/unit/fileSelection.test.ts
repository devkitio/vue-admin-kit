/*
 * @Date: 2025-12-11 13:50:46
 * @LastEditTime: 2025-12-11 14:26:09
 * @FilePath: /ruoyi/PageTemplate/tests/unit/fileSelection.test.ts
 * @Description:
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { handleFileChangeExcel } from "@/shared/utils/fileSelection";

describe("fileSelection", () => {
  let mockInput: HTMLInputElement;
  let clickSpy: ReturnType<typeof vi.fn>;
  let removeSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    clickSpy = vi.fn();
    removeSpy = vi.fn();

    mockInput = {
      type: "",
      accept: "",
      onchange: null as any,
      oncancel: null as any,
      click: clickSpy,
      remove: removeSpy,
    } as unknown as HTMLInputElement;

    vi.spyOn(document, "createElement").mockReturnValue(mockInput);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("handleFileChangeExcel", () => {
    it("应创建正确类型的 input 元素", async () => {
      const promise = handleFileChangeExcel();

      expect(document.createElement).toHaveBeenCalledWith("input");
      expect(mockInput.type).toBe("file");
      expect(mockInput.accept).toContain(".xls");
      expect(mockInput.accept).toContain(".xlsx");
      expect(clickSpy).toHaveBeenCalled();

      // 模拟取消
      mockInput.oncancel?.(new Event("cancel"));
      await promise;
    });

    it("选择文件后应返回文件对象", async () => {
      const mockFile = new File(["content"], "test.xlsx", {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      const promise = handleFileChangeExcel();

      // 模拟文件选择
      mockInput.onchange?.({ target: { files: [mockFile] } } as any);

      const result = await promise;
      expect(result).toBe(mockFile);
      expect(removeSpy).toHaveBeenCalled();
    });

    it("取消选择应返回 null", async () => {
      const promise = handleFileChangeExcel();

      // 模拟取消
      mockInput.oncancel?.(new Event("cancel"));

      const result = await promise;
      expect(result).toBeNull();
      expect(removeSpy).toHaveBeenCalled();
    });

    it("未选择文件应返回 null", async () => {
      const promise = handleFileChangeExcel();

      // 模拟空文件列表
      mockInput.onchange?.({ target: { files: [] } } as any);

      const result = await promise;
      expect(result).toBeNull();
    });
  });
});
