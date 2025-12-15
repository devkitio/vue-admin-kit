import { describe, it, expect, beforeEach } from "vitest";
import { getDictManager, resetDictManager } from "@/shared/utils/DictManager";
import { resetPageTemplateConfig } from "@/components/PageTemplate/config";

describe("DictManager", () => {
  beforeEach(() => {
    resetDictManager();
    resetPageTemplateConfig();
  });

  describe("单例模式", () => {
    it("应返回同一个实例", () => {
      const manager1 = getDictManager();
      const manager2 = getDictManager();
      expect(manager1).toBe(manager2);
    });

    it("重置后应返回新实例", () => {
      const manager1 = getDictManager();
      manager1.set("test", [{ label: "测试", value: "1" }]);

      resetDictManager();

      const manager2 = getDictManager();
      expect(manager2.get("test")).toBeNull();
    });
  });

  describe("缓存操作", () => {
    it("set/get 应正确存取数据", () => {
      const manager = getDictManager();
      const data = [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ];

      manager.set("status", data);

      expect(manager.get("status")).toEqual(data);
    });

    it("has 应正确判断缓存存在", () => {
      const manager = getDictManager();

      expect(manager.has("notExist")).toBe(false);

      manager.set("status", [{ label: "启用", value: "1" }]);
      expect(manager.has("status")).toBe(true);
    });

    it("remove 应删除指定缓存", () => {
      const manager = getDictManager();
      manager.set("status", [{ label: "启用", value: "1" }]);

      const removed = manager.remove("status");

      expect(removed).toBe(true);
      expect(manager.has("status")).toBe(false);
    });

    it("clear 应清除所有缓存", () => {
      const manager = getDictManager();
      manager.set("status", [{ label: "启用", value: "1" }]);
      manager.set("type", [{ label: "类型A", value: "A" }]);

      manager.clear();

      expect(manager.has("status")).toBe(false);
      expect(manager.has("type")).toBe(false);
    });

    it("空 dictType 应返回 null", () => {
      const manager = getDictManager();
      expect(manager.get("")).toBeNull();
      expect(manager.set("", [])).toBe(false);
    });
  });

  describe("字典值转换", () => {
    it("getLabel 应返回正确的标签", () => {
      const manager = getDictManager();
      manager.set("status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ]);

      expect(manager.getLabel("status", "1")).toBe("启用");
      expect(manager.getLabel("status", "0")).toBe("禁用");
    });

    it("getLabel 值不存在时应返回原值", () => {
      const manager = getDictManager();
      manager.set("status", [{ label: "启用", value: "1" }]);

      expect(manager.getLabel("status", "999")).toBe("999");
    });

    it("getLabel 字典不存在时应返回原值", () => {
      const manager = getDictManager();
      expect(manager.getLabel("notExist", "value")).toBe("value");
    });

    it("getLabels 应返回多个标签", () => {
      const manager = getDictManager();
      manager.set("status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
        { label: "待审核", value: "2" },
      ]);

      expect(manager.getLabels("status", ["1", "0"])).toBe("启用,禁用");
      expect(manager.getLabels("status", "1,2")).toBe("启用,待审核");
    });

    it("getValue 应根据标签返回值", () => {
      const manager = getDictManager();
      manager.set("status", [
        { label: "启用", value: "1" },
        { label: "禁用", value: "0" },
      ]);

      expect(manager.getValue("status", "启用")).toBe("1");
      expect(manager.getValue("status", "不存在")).toBeNull();
    });

    it("getTagType 应返回标签类型", () => {
      const manager = getDictManager();
      manager.set("status", [
        { label: "启用", value: "1", elTagType: "success" },
        { label: "禁用", value: "0", elTagType: "danger" },
      ]);

      expect(manager.getTagType("status", "1")).toBe("success");
      expect(manager.getTagType("status", "0")).toBe("danger");
    });
  });

  describe("统计信息", () => {
    it("getStats 应返回正确的统计", () => {
      const manager = getDictManager();
      manager.set("status", [{ label: "启用", value: "1" }]);
      manager.set("type", [{ label: "类型A", value: "A" }]);

      const stats = manager.getStats();

      expect(stats.totalDicts).toBe(2);
      expect(stats.dictKeys).toContain("status");
      expect(stats.dictKeys).toContain("type");
    });
  });
});
