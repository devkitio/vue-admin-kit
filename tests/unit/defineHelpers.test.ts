import { describe, it, expect } from "vitest";
import {
  defineTableOperations,
  defineOperateColumns,
  showWhen,
  showWhenIn,
  showAll,
  showAny,
} from "@/shared/utils/defineHelpers";
import type { pageDataType } from "@/Table/types";

describe("defineHelpers", () => {
  describe("defineTableOperations", () => {
    it("应原样返回配置数组", () => {
      const config = [
        { title: "新增", type: "primary" as const },
        { title: "删除", type: "danger" as const },
      ];

      const result = defineTableOperations(config);

      expect(result).toBe(config);
      expect(result).toHaveLength(2);
    });
  });

  describe("defineOperateColumns", () => {
    it("应原样返回配置数组", () => {
      const config = [
        { title: "编辑", type: "primary" as const, link: true },
        { title: "删除", type: "danger" as const, link: true },
      ];

      const result = defineOperateColumns(config);

      expect(result).toBe(config);
      expect(result).toHaveLength(2);
    });
  });

  describe("showWhen", () => {
    it("参数值匹配时应返回 true", () => {
      const condition = showWhen("status", "1");
      const data = { params: { status: "1" } } as pageDataType;

      expect(condition(data)).toBe(true);
    });

    it("参数值不匹配时应返回 false", () => {
      const condition = showWhen("status", "1");
      const data = { params: { status: "0" } } as pageDataType;

      expect(condition(data)).toBe(false);
    });

    it("参数不存在时应返回 false", () => {
      const condition = showWhen("status", "1");
      const data = { params: {} } as pageDataType;

      expect(condition(data)).toBe(false);
    });

    it("应支持数字类型", () => {
      const condition = showWhen("count", 10);
      const data = { params: { count: 10 } } as pageDataType;

      expect(condition(data)).toBe(true);
    });

    it("应支持布尔类型", () => {
      const condition = showWhen("isActive", true);
      const data = { params: { isActive: true } } as pageDataType;

      expect(condition(data)).toBe(true);
    });
  });

  describe("showWhenIn", () => {
    it("参数值在列表中应返回 true", () => {
      const condition = showWhenIn("status", ["1", "2", "3"]);

      expect(condition({ params: { status: "1" } } as pageDataType)).toBe(true);
      expect(condition({ params: { status: "2" } } as pageDataType)).toBe(true);
      expect(condition({ params: { status: "3" } } as pageDataType)).toBe(true);
    });

    it("参数值不在列表中应返回 false", () => {
      const condition = showWhenIn("status", ["1", "2"]);
      const data = { params: { status: "3" } } as pageDataType;

      expect(condition(data)).toBe(false);
    });

    it("空列表应返回 false", () => {
      const condition = showWhenIn("status", []);
      const data = { params: { status: "1" } } as pageDataType;

      expect(condition(data)).toBe(false);
    });
  });

  describe("showAll", () => {
    it("所有条件满足时应返回 true", () => {
      const condition = showAll(
        showWhen("status", "1"),
        showWhen("role", "admin")
      );
      const data = { params: { status: "1", role: "admin" } } as pageDataType;

      expect(condition(data)).toBe(true);
    });

    it("任一条件不满足时应返回 false", () => {
      const condition = showAll(
        showWhen("status", "1"),
        showWhen("role", "admin")
      );
      const data = { params: { status: "1", role: "user" } } as pageDataType;

      expect(condition(data)).toBe(false);
    });

    it("无条件时应返回 true", () => {
      const condition = showAll();
      const data = { params: {} } as pageDataType;

      expect(condition(data)).toBe(true);
    });

    it("应支持自定义条件函数", () => {
      const condition = showAll(
        showWhen("status", "1"),
        (data) => (data.params?.count as number) > 5
      );

      expect(
        condition({ params: { status: "1", count: 10 } } as pageDataType)
      ).toBe(true);
      expect(
        condition({ params: { status: "1", count: 3 } } as pageDataType)
      ).toBe(false);
    });
  });

  describe("showAny", () => {
    it("任一条件满足时应返回 true", () => {
      const condition = showAny(
        showWhen("status", "1"),
        showWhen("role", "admin")
      );

      expect(
        condition({ params: { status: "1", role: "user" } } as pageDataType)
      ).toBe(true);
      expect(
        condition({ params: { status: "0", role: "admin" } } as pageDataType)
      ).toBe(true);
    });

    it("所有条件都不满足时应返回 false", () => {
      const condition = showAny(
        showWhen("status", "1"),
        showWhen("role", "admin")
      );
      const data = { params: { status: "0", role: "user" } } as pageDataType;

      expect(condition(data)).toBe(false);
    });

    it("无条件时应返回 false", () => {
      const condition = showAny();
      const data = { params: {} } as pageDataType;

      expect(condition(data)).toBe(false);
    });
  });

  describe("组合使用", () => {
    it("showAll 和 showAny 可以嵌套", () => {
      // (status === '1' && role === 'admin') || isSuper === true
      const condition = showAny(
        showAll(showWhen("status", "1"), showWhen("role", "admin")),
        showWhen("isSuper", true)
      );

      // 满足第一组条件
      expect(
        condition({
          params: { status: "1", role: "admin", isSuper: false },
        } as pageDataType)
      ).toBe(true);
      // 满足第二个条件
      expect(
        condition({
          params: { status: "0", role: "user", isSuper: true },
        } as pageDataType)
      ).toBe(true);
      // 都不满足
      expect(
        condition({
          params: { status: "0", role: "user", isSuper: false },
        } as pageDataType)
      ).toBe(false);
    });
  });
});
