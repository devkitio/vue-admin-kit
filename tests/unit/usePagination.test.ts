import { describe, it, expect, vi, beforeEach } from "vitest";
import { usePagination } from "@/components/Table/hooks/usePagination";
import type { pageDataType } from "@/types";

describe("usePagination", () => {
  let mockPageData: pageDataType;
  let mockGetData: ReturnType<typeof vi.fn>;
  let mockListApi: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    mockGetData = vi.fn();
    mockListApi = vi.fn();

    mockPageData = {
      params: {
        pageNum: 1,
        pageSize: 10,
      },
      api: {
        list: mockListApi,
      },
      getData: mockGetData,
    } as unknown as pageDataType;
  });

  describe("handlePageChange", () => {
    it("应更新页码并调用 getData", () => {
      const { handlePageChange } = usePagination(mockPageData);

      handlePageChange(3);

      expect(mockPageData.params?.pageNum).toBe(3);
      expect(mockGetData).toHaveBeenCalledWith(mockListApi, undefined);
    });

    it("params 不存在时不应报错", () => {
      const pageDataWithoutParams = { ...mockPageData, params: undefined };
      const { handlePageChange } = usePagination(pageDataWithoutParams as any);

      expect(() => handlePageChange(2)).not.toThrow();
    });
  });

  describe("handleSizeChange", () => {
    it("应更新 pageSize 并重置 pageNum 为 1", () => {
      mockPageData.params!.pageNum = 5;
      const { handleSizeChange } = usePagination(mockPageData);

      handleSizeChange(20);

      expect(mockPageData.params?.pageNum).toBe(1);
      expect(mockPageData.params?.pageSize).toBe(20);
      expect(mockGetData).toHaveBeenCalled();
    });
  });

  describe("getData", () => {
    it("应调用 pageData.getData", () => {
      const { getData } = usePagination(mockPageData);

      getData();

      expect(mockGetData).toHaveBeenCalledWith(mockListApi, undefined);
    });

    it("应传递成功回调", () => {
      const successCallback = vi.fn();
      const { getData } = usePagination(mockPageData, successCallback);

      getData();

      expect(mockGetData).toHaveBeenCalledWith(mockListApi, successCallback);
    });

    it("api.list 不存在时不应调用 getData", () => {
      const pageDataWithoutApi = { ...mockPageData, api: {} };
      const { getData } = usePagination(pageDataWithoutApi as any);

      getData();

      expect(mockGetData).not.toHaveBeenCalled();
    });
  });
});
