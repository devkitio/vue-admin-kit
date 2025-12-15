import { describe, it, expect } from "vitest";
import { rewriteEditTitle } from "@/components/PageTemplate/utils/rewriteEditTitle";

describe("rewriteEditTitle", () => {
  it("应替换全角【】占位符", () => {
    const result = rewriteEditTitle("编辑【name】", { name: "张三" });
    expect(result).toBe("编辑【张三】");
  });

  it("应替换半角[]占位符", () => {
    const result = rewriteEditTitle("Edit [name]", { name: "John" });
    expect(result).toBe("Edit [John]");
  });

  it("应支持多个占位符", () => {
    const result = rewriteEditTitle("【name】-【age】岁", {
      name: "张三",
      age: 25,
    });
    expect(result).toBe("【张三】-【25】岁");
  });

  it("应支持点路径取值", () => {
    const result = rewriteEditTitle("编辑[user.name]", {
      user: { name: "李四" },
    });
    expect(result).toBe("编辑[李四]");
  });

  it("应支持数组索引路径", () => {
    const result = rewriteEditTitle("【items[0].name】", {
      items: [{ name: "第一项" }],
    });
    expect(result).toBe("【第一项】");
  });

  it("应处理 row. 前缀", () => {
    const result = rewriteEditTitle("【row.name】", { name: "测试" });
    expect(result).toBe("【测试】");
  });

  it("应处理 row.value. 前缀", () => {
    const result = rewriteEditTitle("【row.value.name】", { name: "测试" });
    expect(result).toBe("【测试】");
  });

  it("值不存在时应保留原占位符", () => {
    const result = rewriteEditTitle("编辑【notExist】", {});
    expect(result).toBe("编辑【notExist】");
  });

  it("应支持字符串 fallback", () => {
    const result = rewriteEditTitle(
      "编辑【notExist】",
      {},
      { fallback: "未知" }
    );
    // fallback 替换整个占位符匹配项
    expect(result).toBe("编辑未知");
  });

  it("应支持函数 fallback", () => {
    const result = rewriteEditTitle(
      "编辑【notExist】",
      {},
      {
        fallback: ({ key, bracket }) =>
          `${bracket === "cn" ? "【" : "["}${key}:空${
            bracket === "cn" ? "】" : "]"
          }`,
      }
    );
    // fallback 函数返回值替换整个占位符匹配项
    expect(result).toBe("编辑【notExist:空】");
  });

  it("应支持自定义格式化器", () => {
    const result = rewriteEditTitle(
      "创建于【createTime】",
      { createTime: 1234567890000 },
      {
        formatters: {
          createTime: (v) => new Date(v as number).getFullYear().toString(),
        },
      }
    );
    expect(result).toBe("创建于【2009】");
  });

  it("应处理数组值（合并为逗号分隔）", () => {
    const result = rewriteEditTitle("标签：【tags】", {
      tags: ["Vue", "React", "Angular"],
    });
    expect(result).toBe("标签：【Vue,React,Angular】");
  });

  it("应处理 null/undefined 输入", () => {
    expect(rewriteEditTitle(null, {})).toBe("");
    expect(rewriteEditTitle(undefined, {})).toBe("");
  });

  it("allowPath=false 时应禁用点路径", () => {
    const result = rewriteEditTitle(
      "【user.name】",
      { "user.name": "直接键", user: { name: "嵌套值" } },
      { allowPath: false }
    );
    expect(result).toBe("【直接键】");
  });
});
