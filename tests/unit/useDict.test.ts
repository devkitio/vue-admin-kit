import { describe, it, expect, beforeEach, vi } from "vitest";
import { ref } from "vue";
import {
  useDict,
  useDictLabel,
  useDictOptions,
  getDictLabel,
  getDictLabels,
  clearDictCache,
  isDictLoaded,
  areDictsLoaded,
} from "@/shared/hooks/useDict";
import { getDictManager, resetDictManager } from "@/shared/utils/DictManager";
import { resetPageTemplateConfig } from "@/components/PageTemplate/config";

describe("useDict hooks", () => {
  beforeEach(() => {
    resetDictManager();
    resetPageTemplateConfig();
  });

  describe("useDict", () => {
    it("应返回空对象当字典未加载", () => {
      const result = useDict("sys_status");
      expect(result.sys_status).toEqual([]);
    });

    it("应返回缓存的字典数据", () => {
      const manager = getDictManager();
      manager.set("sys_status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ]);

      const result = useDict("sys_status");

      expect(result.sys_status).toHaveLength(2);
      expect(result.sys_status[0].label).toBe("启用");
    });

    it("应支持多个字典类型", () => {
      const manager = getDictManager();
      manager.set("type_a", [{ label: "A", value: "a" }]);
      manager.set("type_b", [{ label: "B", value: "b" }]);

      const result = useDict("type_a", "type_b");

      expect(result.type_a).toHaveLength(1);
      expect(result.type_b).toHaveLength(1);
    });
  });

  describe("useDictLabel", () => {
    it("应返回字典标签", async () => {
      const manager = getDictManager();
      manager.set("sys_status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ]);

      const label = useDictLabel("sys_status", "1");

      // 等待异步初始化
      await vi.waitFor(() => {
        expect(label.value).toBe("启用");
      });
    });

    it("应支持响应式值", async () => {
      const manager = getDictManager();
      manager.set("sys_status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ]);

      const status = ref("1");
      const label = useDictLabel("sys_status", status);

      await vi.waitFor(() => {
        expect(label.value).toBe("启用");
      });
    });
  });

  describe("useDictOptions", () => {
    it("应返回字典选项", async () => {
      const manager = getDictManager();
      manager.set("sys_status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ]);

      const { options, loading } = useDictOptions("sys_status");

      await vi.waitFor(() => {
        expect(options.value).toHaveLength(2);
        expect(loading.value).toBe(false);
      });
    });
  });

  describe("getDictLabel", () => {
    it("应返回字典标签（同步）", () => {
      const manager = getDictManager();
      manager.set("sys_status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ]);

      expect(getDictLabel("sys_status", "1")).toBe("启用");
      expect(getDictLabel("sys_status", "0")).toBe("禁用");
    });

    it("值不存在应返回原值", () => {
      const manager = getDictManager();
      manager.set("sys_status", [{ label: "启用", value: "1" }]);

      expect(getDictLabel("sys_status", "999")).toBe("999");
    });
  });

  describe("getDictLabels", () => {
    it("应返回多个标签", () => {
      const manager = getDictManager();
      manager.set("sys_status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
        { label: "待审核", value: "2" },
      ]);

      expect(getDictLabels("sys_status", ["1", "0"])).toBe("启用,禁用");
      expect(getDictLabels("sys_status", "1,2")).toBe("启用,待审核");
    });

    it("应支持自定义分隔符", () => {
      const manager = getDictManager();
      manager.set("sys_status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ]);

      expect(getDictLabels("sys_status", ["1", "0"], " / ")).toBe(
        "启用 / 禁用"
      );
    });
  });

  describe("clearDictCache", () => {
    it("应清除指定字典", () => {
      const manager = getDictManager();
      manager.set("type_a", [{ label: "A", value: "a" }]);
      manager.set("type_b", [{ label: "B", value: "b" }]);

      clearDictCache(["type_a"]);

      expect(manager.has("type_a")).toBe(false);
      expect(manager.has("type_b")).toBe(true);
    });

    it("不传参数应清除所有", () => {
      const manager = getDictManager();
      manager.set("type_a", [{ label: "A", value: "a" }]);
      manager.set("type_b", [{ label: "B", value: "b" }]);

      clearDictCache();

      expect(manager.has("type_a")).toBe(false);
      expect(manager.has("type_b")).toBe(false);
    });
  });

  describe("isDictLoaded", () => {
    it("已加载应返回 true", () => {
      const manager = getDictManager();
      manager.set("sys_status", [{ label: "启用", value: "1" }]);

      expect(isDictLoaded("sys_status")).toBe(true);
    });

    it("未加载应返回 false", () => {
      expect(isDictLoaded("notExist")).toBe(false);
    });
  });

  describe("areDictsLoaded", () => {
    it("全部加载应返回 true", () => {
      const manager = getDictManager();
      manager.set("type_a", [{ label: "A", value: "a" }]);
      manager.set("type_b", [{ label: "B", value: "b" }]);

      expect(areDictsLoaded(["type_a", "type_b"])).toBe(true);
    });

    it("部分未加载应返回 false", () => {
      const manager = getDictManager();
      manager.set("type_a", [{ label: "A", value: "a" }]);

      expect(areDictsLoaded(["type_a", "type_b"])).toBe(false);
    });

    it("空数组应返回 true", () => {
      expect(areDictsLoaded([])).toBe(true);
    });
  });
});
