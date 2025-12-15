/*
 * @Date: 2025-12-11 13:12:57
 * @LastEditTime: 2025-12-11 13:40:03
 * @FilePath: /ruoyi/PageTemplate/tests/unit/applyDefaultValues.test.ts
 * @Description:
 */
import { describe, it, expect } from "vitest";
import { applyDefaultValues } from "@/components/PageTemplate/utils/applyDefaultValues";

describe("applyDefaultValues", () => {
  it("应为空值属性设置默认值", () => {
    const target = { name: "", status: null, age: undefined };
    const config = [
      { prop: "name", defaultValue: "默认名称" },
      { prop: "status", defaultValue: "0" },
      { prop: "age", defaultValue: 18 },
    ];

    applyDefaultValues(target, config);

    expect(target.name).toBe("默认名称");
    expect(target.status).toBe("0");
    expect(target.age).toBe(18);
  });

  it("不应覆盖已有值", () => {
    const target = { name: "张三", status: "1" };
    const config = [
      { prop: "name", defaultValue: "默认名称" },
      { prop: "status", defaultValue: "0" },
    ];

    applyDefaultValues(target, config);

    expect(target.name).toBe("张三");
    expect(target.status).toBe("1");
  });

  it("应支持嵌套路径", () => {
    const target: any = { user: { profile: {} } };
    const config = [
      { prop: "user.profile.avatar", defaultValue: "/default.png" },
      { prop: "user.profile.name", defaultValue: "匿名用户" },
    ];

    applyDefaultValues(target, config);

    expect(target.user.profile.avatar).toBe("/default.png");
    expect(target.user.profile.name).toBe("匿名用户");
  });

  it("应支持函数类型的默认值", () => {
    const target = { createTime: "" };
    const config = [{ prop: "createTime", defaultValue: () => "2025-01-01" }];

    applyDefaultValues(target, config);

    expect(target.createTime).toBe("2025-01-01");
  });

  it("函数默认值应接收 ctx 参数", () => {
    const target = { value: "" };
    const ctx = { multiplier: 10 };
    const config = [
      { prop: "value", defaultValue: (c: any) => c.multiplier * 2 },
    ];

    applyDefaultValues(target, config, ctx);

    expect(target.value).toBe(20);
  });

  it("应处理空 target 或 config", () => {
    expect(() => applyDefaultValues(undefined, [])).not.toThrow();
    expect(() => applyDefaultValues({}, undefined)).not.toThrow();
    expect(() => applyDefaultValues({}, [])).not.toThrow();
  });

  it("应跳过没有 prop 的配置项", () => {
    const target = { name: "" };
    const config = [
      { defaultValue: "默认值" },
      { prop: "name", defaultValue: "有效默认值" },
    ];

    applyDefaultValues(target, config as any);

    expect(target.name).toBe("有效默认值");
  });

  it("应自动创建中间对象", () => {
    const target: any = {};
    const config = [{ prop: "a.b.c", defaultValue: "deep value" }];

    applyDefaultValues(target, config);

    expect(target.a.b.c).toBe("deep value");
  });
});
