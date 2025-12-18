import { describe, it, expect, vi, beforeEach } from "vitest";
import { ref } from "vue";
import { useCrudOperations } from "@/components/PageTemplate/hooks/useCrudOperations";
import { ElMessage } from "element-plus";
import type { pageDataType } from "@/types";

// Mock Element Plus
vi.mock("element-plus", () => ({
  ElMessage: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock 依赖
vi.mock("@/shared/utils/checkRes", () => ({
  checkRes: vi.fn((res) => res?.code === 200),
}));

vi.mock("@/shared/utils/formatterRes", () => ({
  formatterRes: vi.fn((res) => res?.data || res),
}));

vi.mock("../utils/rewriteEditTitle", () => ({
  rewriteEditTitle: vi.fn((title) => title),
}));

vi.mock("../utils/applyDefaultValues", () => ({
  applyDefaultValues: vi.fn(),
}));

describe("useCrudOperations", () => {
  const createPageData = (overrides = {}): pageDataType =>
    ({
      params: {},
      api: {
        list: vi.fn(),
        detail: vi
          .fn()
          .mockResolvedValue({ code: 200, data: { id: 1, name: "test" } }),
        add: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
      getData: vi.fn(),
      delData: vi.fn(),
      ...overrides,
    } as unknown as pageDataType);

  const createOptions = () => ({
    autoIntegration: ref(true),
    formOptions: ref({ addTitle: "新增", editTitle: "编辑" }),
    actualFormConfig: ref([]),
    searchDataSuccess: vi.fn(),
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("初始化", () => {
    it("应返回正确的状态和方法", () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const result = useCrudOperations(pageData, emit, options);

      expect(result).toHaveProperty("detailVisible");
      expect(result).toHaveProperty("formVisible");
      expect(result).toHaveProperty("dialogLoading");
      expect(result).toHaveProperty("submitLoading");
      expect(result).toHaveProperty("formTitle");
      expect(result).toHaveProperty("isEdit");
      expect(result).toHaveProperty("detailData");
      expect(result).toHaveProperty("formData");
      expect(result).toHaveProperty("handleDetail");
      expect(result).toHaveProperty("handleAdd");
      expect(result).toHaveProperty("handleEdit");
      expect(result).toHaveProperty("handleSubmit");
      expect(result).toHaveProperty("handleDelete");
    });

    it("初始状态应正确", () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const { detailVisible, formVisible, isEdit } = useCrudOperations(
        pageData,
        emit,
        options
      );

      expect(detailVisible.value).toBe(false);
      expect(formVisible.value).toBe(false);
      expect(isEdit.value).toBe(false);
    });
  });

  describe("handleDetail", () => {
    it("应打开详情弹窗并调用 API", async () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const { handleDetail, detailVisible, detailData } = useCrudOperations(
        pageData,
        emit,
        options
      );

      await handleDetail({ id: 1 });

      expect(emit).toHaveBeenCalledWith("detail", { id: 1 });
      expect(detailVisible.value).toBe(true);
      expect(pageData.api?.detail).toHaveBeenCalledWith(1);
    });

    it("无 detail API 时应使用行数据", async () => {
      const pageData = createPageData({ api: { list: vi.fn() } });
      const emit = vi.fn();
      const options = createOptions();

      const { handleDetail, detailData } = useCrudOperations(
        pageData,
        emit,
        options
      );

      await handleDetail({ id: 1, name: "row data" });

      expect(detailData.value).toEqual({ id: 1, name: "row data" });
    });

    it("API 失败时应回退到行数据", async () => {
      const pageData = createPageData({
        api: {
          list: vi.fn(),
          detail: vi.fn().mockRejectedValue(new Error("Failed")),
        },
      });
      const emit = vi.fn();
      const options = createOptions();

      const { handleDetail, detailData } = useCrudOperations(
        pageData,
        emit,
        options
      );

      await handleDetail({ id: 1, name: "fallback" });

      expect(detailData.value).toEqual({ id: 1, name: "fallback" });
      expect(ElMessage.error).toHaveBeenCalledWith("获取详情失败");
    });
  });

  describe("handleAdd", () => {
    it("应打开表单弹窗", () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const { handleAdd, formVisible, formTitle, isEdit } = useCrudOperations(
        pageData,
        emit,
        options
      );

      handleAdd();

      expect(formVisible.value).toBe(true);
      expect(formTitle.value).toBe("新增");
      expect(isEdit.value).toBe(false);
      expect(emit).toHaveBeenCalledWith("add", expect.any(Object));
    });

    it("应合并传入的初始数据", () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const { handleAdd, formData } = useCrudOperations(
        pageData,
        emit,
        options
      );

      handleAdd({ type: "custom", status: "1" });

      expect(formData.value.type).toBe("custom");
      expect(formData.value.status).toBe("1");
    });
  });

  describe("handleEdit", () => {
    it("应打开表单弹窗并调用 detail API", async () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const { handleEdit, formVisible, formTitle, isEdit } = useCrudOperations(
        pageData,
        emit,
        options
      );

      await handleEdit({ id: 1 });

      expect(formVisible.value).toBe(true);
      expect(formTitle.value).toBe("编辑");
      expect(isEdit.value).toBe(true);
      expect(pageData.api?.detail).toHaveBeenCalled();
      expect(emit).toHaveBeenCalledWith("edit", expect.any(Object));
    });

    it("无 detail API 时应使用行数据", async () => {
      const pageData = createPageData({ api: { list: vi.fn() } });
      const emit = vi.fn();
      const options = createOptions();

      const { handleEdit, formData } = useCrudOperations(
        pageData,
        emit,
        options
      );

      await handleEdit({ id: 1, name: "row" });

      expect(formData.value).toEqual({ id: 1, name: "row" });
    });

    it("应支持额外参数覆盖", async () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const { handleEdit, formData } = useCrudOperations(
        pageData,
        emit,
        options
      );

      await handleEdit({ id: 1 }, { customField: "value" });

      expect(formData.value.customField).toBe("value");
    });
  });

  describe("handleDelete", () => {
    it("应触发 delete 事件", async () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const { handleDelete } = useCrudOperations(pageData, emit, options);

      await handleDelete([1, 2, 3]);

      expect(emit).toHaveBeenCalledWith("delete", [1, 2, 3]);
    });

    it("autoIntegration 为 true 时应调用 delData", async () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const { handleDelete } = useCrudOperations(pageData, emit, options);

      await handleDelete([{ id: 1 }]);

      expect(pageData.delData).toHaveBeenCalled();
    });

    it("autoIntegration 为 false 时不应调用 delData", async () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();
      options.autoIntegration = ref(false);

      const { handleDelete } = useCrudOperations(pageData, emit, options);

      await handleDelete([1]);

      expect(pageData.delData).not.toHaveBeenCalled();
    });
  });

  describe("handleDetailClose", () => {
    it("应关闭详情弹窗", async () => {
      const pageData = createPageData();
      const emit = vi.fn();
      const options = createOptions();

      const { handleDetail, handleDetailClose, detailVisible } =
        useCrudOperations(pageData, emit, options);

      await handleDetail({ id: 1 });
      expect(detailVisible.value).toBe(true);

      handleDetailClose();
      expect(detailVisible.value).toBe(false);
    });
  });
});
