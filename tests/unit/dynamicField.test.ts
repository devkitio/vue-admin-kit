/*
 * @Date: 2025-12-11 13:13:48
 * @LastEditTime: 2025-12-11 13:51:18
 * @FilePath: /ruoyi/PageTemplate/tests/unit/dynamicField.test.ts
 * @Description:
 */
import { describe, it, expect } from "vitest";
import {
  createFieldAccessor,
  resolvePlaceholder,
} from "@/components/PageTemplate/utils/dynamicField";

describe("dynamicField.ts", () => {
  describe("createFieldAccessor", () => {
    it("应通过点路径获取值", () => {
      const target = { nested: { value: "foo" } };
      const accessor = createFieldAccessor(() => target);
      expect(accessor.get("nested.value")).toBe("foo");
    });

    it("应通过点路径设置值", () => {
      const target = { nested: { value: "foo" } };
      const accessor = createFieldAccessor(() => target);
      accessor.set("nested.value", "bar");
      expect(target.nested.value).toBe("bar");
    });

    it("应支持数组索引路径", () => {
      const target: any = {};
      const accessor = createFieldAccessor(() => target);
      accessor.set("items[0].name", "first");
      expect(accessor.get("items[0].name")).toBe("first");
    });

    it("应自动创建中间对象", () => {
      const target: any = {};
      const accessor = createFieldAccessor(() => target);
      accessor.set("a.b.c", "deep");
      expect(target.a.b.c).toBe("deep");
    });

    it("获取不存在的路径应返回 undefined", () => {
      const target = {};
      const accessor = createFieldAccessor(() => target);
      expect(accessor.get("not.exist.path")).toBeUndefined();
    });
  });

  describe("resolvePlaceholder", () => {
    it('select 类型应返回"请选择"前缀', () => {
      expect(resolvePlaceholder({ type: "select", label: "状态" })).toBe(
        "请选择状态"
      );
    });

    it('input 类型应返回"请输入"前缀', () => {
      expect(resolvePlaceholder({ type: "input", label: "姓名" })).toBe(
        "请输入姓名"
      );
    });

    it('upload 类型应返回"请上传"前缀', () => {
      expect(resolvePlaceholder({ type: "upload", label: "附件" })).toBe(
        "请上传附件"
      );
    });

    it("自定义 placeholder 应优先使用", () => {
      expect(
        resolvePlaceholder({
          type: "input",
          label: "姓名",
          placeholder: "自定义提示",
        })
      ).toBe("自定义提示");
    });

    it('textarea 类型应返回"请输入"前缀', () => {
      expect(resolvePlaceholder({ type: "textarea", label: "备注" })).toBe(
        "请输入备注"
      );
    });

    it('date 类型应返回"请选择"前缀', () => {
      expect(resolvePlaceholder({ type: "date", label: "日期" })).toBe(
        "请选择日期"
      );
    });

    it('time 类型应返回"请选择"前缀', () => {
      expect(resolvePlaceholder({ type: "time", label: "时间" })).toBe(
        "请选择时间"
      );
    });

    it('number 类型应返回"请选择"前缀', () => {
      expect(resolvePlaceholder({ type: "number", label: "数量" })).toBe(
        "请选择数量"
      );
    });

    it('radio 类型应返回"请选择"前缀', () => {
      expect(resolvePlaceholder({ type: "radio", label: "性别" })).toBe(
        "请选择性别"
      );
    });

    it('未知类型应返回"请输入"前缀', () => {
      expect(
        resolvePlaceholder({ type: "unknown" as any, label: "内容" })
      ).toBe("请输入内容");
    });

    it("无 label 时应只返回前缀", () => {
      expect(resolvePlaceholder({ type: "input" } as any)).toBe("请输入");
    });
  });
});
