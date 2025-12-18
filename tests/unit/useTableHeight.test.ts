import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import {
  useTableHeight,
  resetTableHeightState,
} from "@/shared/hooks/useTableHeight";
import { resetPageTemplateConfig } from "@/components/PageTemplate/config";

// Mock usePageTemplateConfig
vi.mock("@/components/PageTemplate/config", () => ({
  usePageTemplateConfig: vi.fn(() => ({
    dependencies: {
      calculateHeight: vi.fn((formHeight: number) => 600 - formHeight),
    },
  })),
  resetPageTemplateConfig: vi.fn(),
}));

describe("useTableHeight", () => {
  beforeEach(() => {
    resetTableHeightState();
    vi.clearAllMocks();
  });

  afterEach(() => {
    resetTableHeightState();
  });

  describe("初始化", () => {
    it("应返回正确的状态和方法", () => {
      const result = useTableHeight();

      expect(result).toHaveProperty("tableHeight");
      expect(result).toHaveProperty("queryFormRef");
      expect(result).toHaveProperty("showSearch");
      expect(result).toHaveProperty("isHeightReady");
      expect(result).toHaveProperty("calculateTableHeight");
      expect(result).toHaveProperty("debouncedCalculateHeight");
      expect(result).toHaveProperty("preCalculateHeight");
    });

    it("应使用默认值初始化", () => {
      const { tableHeight, showSearch, isHeightReady, queryFormRef } =
        useTableHeight();

      expect(tableHeight.value).toBeGreaterThan(0);
      expect(showSearch.value).toBe(true);
      expect(isHeightReady.value).toBe(false);
      expect(queryFormRef.value).toBe(null);
    });
  });

  describe("showSearch", () => {
    it("应支持切换搜索显示状态", () => {
      const { showSearch } = useTableHeight();

      expect(showSearch.value).toBe(true);

      showSearch.value = false;
      expect(showSearch.value).toBe(false);
    });
  });

  describe("queryFormRef", () => {
    it("应支持设置表单引用", () => {
      const { queryFormRef } = useTableHeight();
      const mockRef = { offsetHeight: 100 };

      queryFormRef.value = mockRef;

      expect(queryFormRef.value).toStrictEqual(mockRef);
    });
  });

  describe("calculateTableHeight", () => {
    it("应为异步函数", () => {
      const { calculateTableHeight } = useTableHeight();

      expect(typeof calculateTableHeight).toBe("function");
      expect(calculateTableHeight()).toBeInstanceOf(Promise);
    });
  });

  describe("debouncedCalculateHeight", () => {
    it("应为函数", () => {
      const { debouncedCalculateHeight } = useTableHeight();

      expect(typeof debouncedCalculateHeight).toBe("function");
    });

    it("应支持自定义延迟", () => {
      const { debouncedCalculateHeight } = useTableHeight();

      // 不应抛出错误
      expect(() => debouncedCalculateHeight(200)).not.toThrow();
    });
  });

  describe("preCalculateHeight", () => {
    it("应为函数", () => {
      const { preCalculateHeight } = useTableHeight();

      expect(typeof preCalculateHeight).toBe("function");
    });

    it("应支持正负高度变化量", () => {
      const { preCalculateHeight } = useTableHeight();

      // 不应抛出错误
      expect(() => preCalculateHeight(100)).not.toThrow();
      expect(() => preCalculateHeight(-50)).not.toThrow();
    });
  });

  describe("resetTableHeightState", () => {
    it("应重置所有状态", () => {
      const { tableHeight, showSearch, queryFormRef, isHeightReady } =
        useTableHeight();

      // 修改状态
      showSearch.value = false;
      queryFormRef.value = { offsetHeight: 100 };

      // 重置
      resetTableHeightState();

      // 获取新状态
      const newState = useTableHeight();
      expect(newState.tableHeight.value).toBe(500);
      expect(newState.showSearch.value).toBe(true);
      expect(newState.queryFormRef.value).toBe(null);
      expect(newState.isHeightReady.value).toBe(false);
    });
  });

  describe("单例模式", () => {
    it("多次调用应共享同一状态", () => {
      const state1 = useTableHeight();
      const state2 = useTableHeight();

      state1.showSearch.value = false;

      expect(state2.showSearch.value).toBe(false);
    });

    it("tableHeight 应在实例间共享", () => {
      const state1 = useTableHeight();
      const state2 = useTableHeight();

      expect(state1.tableHeight).toBe(state2.tableHeight);
    });
  });
});
