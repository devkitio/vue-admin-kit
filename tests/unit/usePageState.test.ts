import { describe, it, expect, vi, beforeEach } from "vitest";
import { useState } from "@/shared/hooks/usePage/state";
import { ElMessage, ElMessageBox } from "element-plus";

// Mock Element Plus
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

// Mock checkRes 和 formatterListRes
vi.mock("@/shared/utils/checkRes", () => ({
  checkRes: vi.fn((res) => res?.code === 200),
}));

vi.mock("@/shared/utils/formatterRes", () => ({
  formatterListRes: vi.fn((res) => ({
    rows: res?.data?.rows || res?.rows || [],
    total: res?.data?.total || res?.total || 0,
  })),
}));

vi.mock("@/shared/utils/permission", () => ({
  checkPagePermi: vi.fn(() => true),
}));

describe("usePage/state - useState", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("初始化", () => {
    it("应使用默认参数初始化", () => {
      const { data } = useState({});

      expect(data.params).toEqual({
        pageNum: 1,
        pageSize: 15,
      });
      expect(data.total).toBe(0);
      expect(data.checkTableData).toEqual([]);
      expect(data.showSearch).toBe(true);
    });

    it("应合并传入的 params", () => {
      const { data } = useState({
        params: { status: "1", keyword: "test" },
      });

      expect(data.params?.status).toBe("1");
      expect(data.params?.keyword).toBe("test");
      expect(data.params?.pageNum).toBe(1);
    });

    it("应从 searchConfig 提取默认值", () => {
      const { data } = useState({
        searchConfig: [
          { prop: "name", defaultValue: "默认名称" },
          { prop: "status", defaultValue: "1" },
          { prop: "type" }, // 无默认值
        ],
      });

      expect(data.params?.name).toBe("默认名称");
      expect(data.params?.status).toBe("1");
      expect(data.params?.type).toBe(null);
    });

    it("应支持 searchConfig 为对象格式", () => {
      const { data } = useState({
        searchConfig: {
          config: [{ prop: "name", defaultValue: "test" }],
          options: {},
        },
      });

      expect(data.params?.name).toBe("test");
    });
  });

  describe("tableOptions 默认配置", () => {
    it("应包含默认表格配置", () => {
      const { data } = useState({});

      expect(data.tableOptions?.border).toBe(true);
      expect(data.tableOptions?.columnConfig?.resizable).toBe(true);
      expect(data.tableOptions?.toolbarConfig?.custom).toBe(true);
      expect(data.tableOptions?.loading).toBe(false);
    });

    it("应合并传入的 tableOptions", () => {
      const { data } = useState({
        tableOptions: {
          stripe: true,
          height: 500,
        },
      });

      expect(data.tableOptions?.stripe).toBe(true);
      expect(data.tableOptions?.height).toBe(500);
      expect(data.tableOptions?.border).toBe(true); // 默认值保留
    });

    it("seqConfig.seqMethod 应正确计算序号", () => {
      const { data } = useState({
        params: { pageNum: 2, pageSize: 10 },
      });

      const seqMethod = data.tableOptions?.seqConfig?.seqMethod;
      expect(seqMethod?.({ rowIndex: 0 })).toBe(11); // (2-1)*10 + 0 + 1
      expect(seqMethod?.({ rowIndex: 4 })).toBe(15); // (2-1)*10 + 4 + 1
    });
  });

  describe("getData", () => {
    it("应调用 API 并更新数据", async () => {
      const { data, getData } = useState({});
      const mockApi = vi.fn().mockResolvedValue({
        code: 200,
        rows: [{ id: 1 }, { id: 2 }],
        total: 100,
      });

      await getData(mockApi);

      expect(mockApi).toHaveBeenCalledWith(data.params);
      expect(data.tableOptions?.data).toHaveLength(2);
      expect(data.total).toBe(100);
      expect(data.tableOptions?.loading).toBe(false);
    });

    it("应支持回调函数", async () => {
      const { data, getData } = useState({});
      const mockApi = vi
        .fn()
        .mockResolvedValue({ code: 200, rows: [], total: 0 });
      const callback = vi.fn();

      await getData(mockApi, callback);

      expect(callback).toHaveBeenCalledWith({
        res: expect.any(Object),
        params: data.params,
      });
    });

    it("API 失败时应清空数据", async () => {
      const { data, getData } = useState({});
      const mockApi = vi.fn().mockRejectedValue(new Error("Network Error"));

      await getData(mockApi);

      expect(data.tableOptions?.data).toEqual([]);
      expect(data.total).toBe(0);
      expect(data.tableOptions?.loading).toBe(false);
    });

    it("无 API 时应输出错误", async () => {
      const { getData } = useState({});
      const consoleSpy = vi
        .spyOn(console, "error")
        .mockImplementation(() => {});

      await getData(undefined as any);

      expect(consoleSpy).toHaveBeenCalledWith("缺少list API接口配置");
    });
  });

  describe("delData", () => {
    it("应删除单条数据", async () => {
      const { data, delData, getData } = useState({});
      const delApi = vi.fn().mockResolvedValue({ code: 200 });
      const getApi = vi
        .fn()
        .mockResolvedValue({ code: 200, rows: [], total: 0 });
      (ElMessageBox.confirm as any).mockResolvedValue("confirm");

      await delData(delApi, getApi, { id: 1 }, "id");

      expect(delApi).toHaveBeenCalledWith(1);
      expect(ElMessage.success).toHaveBeenCalled();
    });

    it("应批量删除数据", async () => {
      const { data, delData } = useState({});
      data.checkTableData = [{ id: 1 }, { id: 2 }, { id: 3 }];
      const delApi = vi.fn().mockResolvedValue({ code: 200 });
      const getApi = vi
        .fn()
        .mockResolvedValue({ code: 200, rows: [], total: 0 });
      (ElMessageBox.confirm as any).mockResolvedValue("confirm");

      await delData(delApi, getApi, undefined, "id");

      expect(delApi).toHaveBeenCalledWith([1, 2, 3]);
    });

    it("未选择数据时应提示警告", async () => {
      const { data, delData } = useState({});
      data.checkTableData = [];
      const delApi = vi.fn();
      const getApi = vi.fn();

      await delData(delApi, getApi, undefined, "id");

      expect(ElMessage.warning).toHaveBeenCalledWith("请选择要删除的数据");
      expect(delApi).not.toHaveBeenCalled();
    });

    it("用户取消时不应执行删除", async () => {
      const { delData } = useState({});
      const delApi = vi.fn();
      const getApi = vi.fn();
      (ElMessageBox.confirm as any).mockRejectedValue("cancel");

      await delData(delApi, getApi, { id: 1 }, "id");

      expect(delApi).not.toHaveBeenCalled();
    });
  });

  describe("resetSearchParams", () => {
    it("应重置搜索参数", () => {
      const { data, resetSearchParams } = useState({
        params: { name: "test", status: "1" },
      });

      resetSearchParams();

      expect(data.params?.name).toBe("");
      expect(data.params?.status).toBe("");
      expect(data.params?.pageNum).toBe(1);
      expect(data.params?.pageSize).toBe(15);
    });

    it("应排除指定的 key", () => {
      const { data, resetSearchParams } = useState({
        params: { name: "test", customKey: "keep" },
      });

      resetSearchParams(["pageNum", "pageSize", "customKey"]);

      expect(data.params?.name).toBe("");
      expect(data.params?.customKey).toBe("keep");
    });
  });

  describe("selectChangeEvent", () => {
    it("应更新选中数据", () => {
      const { data } = useState({});
      const selection = [{ id: 1 }, { id: 2 }];

      data.selectChangeEvent?.(selection);

      expect(data.checkTableData).toEqual(selection);
    });
  });

  describe("crudOperation", () => {
    it("新增成功应返回 true", async () => {
      const { crudOperation } = useState({});
      const api = vi.fn().mockResolvedValue({ code: 200 });

      const result = await crudOperation("add", api, { name: "test" });

      expect(result).toBe(true);
      expect(ElMessage.success).toHaveBeenCalledWith("新增成功");
    });

    it("更新成功应返回 true", async () => {
      const { crudOperation } = useState({});
      const api = vi.fn().mockResolvedValue({ code: 200 });

      const result = await crudOperation("update", api, {
        id: 1,
        name: "test",
      });

      expect(result).toBe(true);
      expect(ElMessage.success).toHaveBeenCalledWith("更新成功");
    });

    it("操作失败应返回 false", async () => {
      const { crudOperation } = useState({});
      const api = vi.fn().mockRejectedValue(new Error("Failed"));

      const result = await crudOperation("add", api, {});

      expect(result).toBe(false);
    });
  });
});
