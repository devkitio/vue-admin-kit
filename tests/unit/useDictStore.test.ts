import { describe, it, expect, beforeEach } from "vitest";
import { useDictStore } from "@/shared/hooks/useDictStore";
import { resetDictManager } from "@/shared/utils/DictManager";
import { resetPageTemplateConfig } from "@/components/PageTemplate/config";

describe("useDictStore", () => {
  beforeEach(() => {
    resetDictManager();
    resetPageTemplateConfig();
  });

  describe("getDict / setDict", () => {
    it("setDict 后 getDict 应返回数据", () => {
      const store = useDictStore();
      const data = [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ];

      store.setDict("status", data);

      expect(store.getDict("status")).toEqual(data);
    });

    it("未设置的字典应返回 null", () => {
      const store = useDictStore();
      expect(store.getDict("notExist")).toBeNull();
    });
  });

  describe("isDictCached", () => {
    it("已缓存应返回 true", () => {
      const store = useDictStore();
      store.setDict("status", [{ label: "启用", value: "1" }]);

      expect(store.isDictCached("status")).toBe(true);
    });

    it("未缓存应返回 false", () => {
      const store = useDictStore();
      expect(store.isDictCached("notExist")).toBe(false);
    });
  });

  describe("removeDict", () => {
    it("应删除指定字典", () => {
      const store = useDictStore();
      store.setDict("status", [{ label: "启用", value: "1" }]);

      const removed = store.removeDict("status");

      expect(removed).toBe(true);
      expect(store.isDictCached("status")).toBe(false);
    });
  });

  describe("cleanDict", () => {
    it("应清除所有字典", () => {
      const store = useDictStore();
      store.setDict("status", [{ label: "启用", value: "1" }]);
      store.setDict("type", [{ label: "类型A", value: "A" }]);

      store.cleanDict();

      expect(store.isDictCached("status")).toBe(false);
      expect(store.isDictCached("type")).toBe(false);
    });
  });

  describe("getStats", () => {
    it("应返回统计信息", () => {
      const store = useDictStore();
      store.setDict("status", [{ label: "启用", value: "1" }]);
      store.setDict("type", [{ label: "类型A", value: "A" }]);

      const stats = store.getStats();

      expect(stats.totalDicts).toBe(2);
      expect(stats.dictKeys).toContain("status");
      expect(stats.dictKeys).toContain("type");
    });
  });

  describe("loadDict", () => {
    it("空 key 应返回 false", async () => {
      const store = useDictStore();
      const result = await store.loadDict("");
      expect(result).toBe(false);
    });
  });

  describe("loadDicts", () => {
    it("空数组应返回空 Map", async () => {
      const store = useDictStore();
      const result = await store.loadDicts([]);
      expect(result.size).toBe(0);
    });
  });

  describe("响应式状态", () => {
    it("dict 应是响应式的", () => {
      const store = useDictStore();

      expect(store.dict).toBeDefined();
      expect(store.dict.value).toBeInstanceOf(Map);
    });

    it("loadingStates 应是响应式的", () => {
      const store = useDictStore();

      expect(store.loadingStates).toBeDefined();
      expect(store.loadingStates.value).toBeInstanceOf(Map);
    });

    it("errors 应是响应式的", () => {
      const store = useDictStore();

      expect(store.errors).toBeDefined();
      expect(store.errors.value).toBeInstanceOf(Map);
    });
  });
});
