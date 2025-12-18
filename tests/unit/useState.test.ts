import { describe, it, expect, vi, beforeEach } from "vitest";
import { nextTick, isRef, reactive } from "vue";
import { useState } from "@/components/PageTemplate/hooks/useState/core";
import { ElMessage, ElMessageBox } from "element-plus";

// Mock element-plus components
vi.mock("element-plus", () => ({
  ElMessage: {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
  },
  ElMessageBox: {
    confirm: vi.fn(),
  },
}));

// Mock logger
const mockLogger = {
  error: vi.fn(),
  warn: vi.fn(),
  info: vi.fn(),
};

describe("useState Hook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Initialization", () => {
    it("should initialize with default values", () => {
      const { data } = useState({
        logger: mockLogger,
      });

      expect(data.params).toEqual({
        pageNum: 1,
        pageSize: 15,
      });
      expect(data.tableOptions?.loading).toBe(false);
      expect(data.tableOptions?.data).toEqual([]);
      expect(data.total).toBe(0);
    });

    it("should merge custom params", () => {
      const { data } = useState({
        params: { status: "active", pageSize: 20 },
        logger: mockLogger,
      });

      expect(data.params).toMatchObject({
        pageNum: 1,
        pageSize: 20,
        status: "active",
      });
    });
  });

  describe("getData (List Query)", () => {
    it("should fetch data and update state successfully", async () => {
      const { data, getData } = useState({ logger: mockLogger });
      const mockApi = vi.fn().mockResolvedValue({
        code: 200,
        rows: [{ id: 1, name: "Test" }],
        total: 1,
      });

      await getData(mockApi);

      expect(data.tableOptions?.loading).toBe(false);
      expect(data.tableOptions?.data).toHaveLength(1);
      expect(data.tableOptions?.data?.[0].name).toBe("Test");
      expect(data.total).toBe(1);
      expect(mockApi).toHaveBeenCalledWith(data.params);
    });

    it("should handle API error gracefully", async () => {
      const { data, getData } = useState({ logger: mockLogger });
      const mockApi = vi.fn().mockRejectedValue(new Error("Network Error"));

      await getData(mockApi);

      expect(data.tableOptions?.loading).toBe(false);
      expect(data.tableOptions?.data).toEqual([]);
      expect(mockLogger.error).toHaveBeenCalled();
      expect(ElMessage.error).toHaveBeenCalled();
    });

    it("should use transformParams hook", async () => {
      const transformParams = vi.fn((params) => ({
        ...params,
        page: params.pageNum, // map pageNum to page
      }));

      const { getData } = useState({
        logger: mockLogger,
        transformParams,
      });

      const mockApi = vi.fn().mockResolvedValue({ code: 200, rows: [], total: 0 });

      await getData(mockApi);

      expect(transformParams).toHaveBeenCalled();
      expect(mockApi).toHaveBeenCalledWith(expect.objectContaining({ page: 1 }));
    });

    it("should use transformResponse hook", async () => {
      const transformResponse = vi.fn((res) => ({
        rows: res.data.list,
        total: res.data.count,
      }));

      const { data, getData } = useState({
        logger: mockLogger,
        transformResponse,
      });

      // Non-standard API response structure
      const mockApi = vi.fn().mockResolvedValue({
        code: 200,
        data: {
          list: [{ id: 1 }],
          count: 10,
        },
      });

      await getData(mockApi);

      expect(transformResponse).toHaveBeenCalled();
      expect(data.tableOptions?.data).toHaveLength(1);
      expect(data.total).toBe(10);
    });
  });

  describe("delData (Delete Operation)", () => {
    it("should delete single item and refresh list", async () => {
      const { delData } = useState({ logger: mockLogger });
      const mockDelApi = vi.fn().mockResolvedValue({ code: 200 });
      const mockGetApi = vi.fn().mockResolvedValue({ code: 200, rows: [], total: 0 });
      
      // Mock confirm dialog
      vi.mocked(ElMessageBox.confirm).mockResolvedValue(true as any);

      const row = { id: 123 };
      await delData(mockDelApi, mockGetApi, row);

      expect(ElMessageBox.confirm).toHaveBeenCalled();
      expect(mockDelApi).toHaveBeenCalledWith(123);
      expect(ElMessage.success).toHaveBeenCalled();
      expect(mockGetApi).toHaveBeenCalled(); // Should refresh list
    });

    it("should handle batch delete", async () => {
      const { data, delData } = useState({ logger: mockLogger });
      data.checkTableData = [{ id: 1 }, { id: 2 }];

      const mockDelApi = vi.fn().mockResolvedValue({ code: 200 });
      const mockGetApi = vi.fn().mockResolvedValue({ code: 200, rows: [], total: 0 });
      
      vi.mocked(ElMessageBox.confirm).mockResolvedValue(true as any);

      await delData(mockDelApi, mockGetApi);

      expect(mockDelApi).toHaveBeenCalledWith([1, 2]);
    });

    it("should cancel delete if user cancels confirmation", async () => {
        const { delData } = useState({ logger: mockLogger });
        const mockDelApi = vi.fn();
        const mockGetApi = vi.fn();

        // Mock cancel
        vi.mocked(ElMessageBox.confirm).mockRejectedValue("cancel");

        await delData(mockDelApi, mockGetApi, { id: 1 });

        expect(mockDelApi).not.toHaveBeenCalled();
    });
  });

  describe("resetSearchParams", () => {
    it("should reset params but keep pagination", () => {
      const { data, resetSearchParams } = useState({
        params: { name: "test", status: 1, pageNum: 2, pageSize: 20 },
        logger: mockLogger,
      });

      resetSearchParams();

      expect(data.params).toMatchObject({
        name: "",
        status: "",
        pageNum: 1, // Should reset to page 1
        pageSize: 20, // Should keep page size
      });
    });
  });
});
