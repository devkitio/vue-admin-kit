/**
 * @file 标签列渲染 Hook 测试
 * @description 使用 fast-check 进行属性测试
 */

import { describe, it, expect, beforeEach } from "vitest";
import fc from "fast-check";
import { useTagColumns } from "@/components/Table/hooks/useTagColumns";
import type { ColumnConfigItem, TagConfig } from "@/types";

describe("useTagColumns", () => {
  /**
   * **Feature: column-tags, Property 1: 标签配置触发渲染**
   * **Validates: Requirements 1.1**
   *
   * _For any_ 列配置包含 `tags` 属性，渲染输出 SHALL 包含 Tag 组件元素
   */
  describe("Property 1: 标签配置触发渲染", () => {
    it("配置了 tags 属性的列应自动注入 slots.default 渲染函数", () => {
      fc.assert(
        fc.property(
          // 生成有效的字段名
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          // 生成标签配置
          fc.record({
            field: fc.option(
              fc
                .string({ minLength: 1, maxLength: 20 })
                .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
              { nil: undefined }
            ),
            type: fc.option(
              fc.constantFrom(
                "primary",
                "success",
                "warning",
                "danger",
                "info"
              ),
              { nil: undefined }
            ),
          }),
          (fieldName, tagsConfig) => {
            const columns: ColumnConfigItem[] = [
              {
                field: fieldName,
                title: "测试列",
                tags: tagsConfig as TagConfig,
              },
            ];

            const { processedColumns } = useTagColumns(columns);
            const processed = processedColumns.value[0];

            // 应注入 slots.default 渲染函数
            expect(processed.slots).toBeDefined();
            expect(processed.slots?.default).toBeDefined();
            expect(typeof processed.slots?.default).toBe("function");
          }
        ),
        { numRuns: 100 }
      );
    });

    it("未配置 tags 属性的列不应注入渲染函数", () => {
      fc.assert(
        fc.property(
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          (fieldName) => {
            const columns: ColumnConfigItem[] = [
              {
                field: fieldName,
                title: "测试列",
                // 没有 tags 配置
              },
            ];

            const { processedColumns } = useTagColumns(columns);
            const processed = processedColumns.value[0];

            // 不应注入 slots.default
            expect(processed.slots?.default).toBeUndefined();
          }
        ),
        { numRuns: 100 }
      );
    });

    it("已有自定义 slots.default 的列不应被覆盖", () => {
      const customSlot = () => "custom";

      fc.assert(
        fc.property(
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          (fieldName) => {
            const columns: ColumnConfigItem[] = [
              {
                field: fieldName,
                title: "测试列",
                tags: { type: "info" },
                slots: { default: customSlot },
              },
            ];

            const { processedColumns } = useTagColumns(columns);
            const processed = processedColumns.value[0];

            // 自定义插槽不应被覆盖
            expect(processed.slots?.default).toBe(customSlot);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * **Feature: column-tags, Property 2: 字段读取正确性**
   * **Validates: Requirements 1.2, 1.3**
   *
   * _For any_ `tags.field` 配置值，系统 SHALL 从该字段读取标签数据；未配置时 SHALL 从列的 `field` 读取
   */
  describe("Property 2: 字段读取正确性", () => {
    it("指定 tags.field 时应从该字段读取标签数据", () => {
      fc.assert(
        fc.property(
          // 列字段名
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          // 标签数据字段名（不同于列字段）
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          // 标签数据
          fc.array(
            fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
            { minLength: 1, maxLength: 5 }
          ),
          (columnField, tagsField, tagsData) => {
            // 确保两个字段名不同
            if (columnField === tagsField) return;

            const columns: ColumnConfigItem[] = [
              {
                field: columnField,
                title: "测试列",
                tags: { field: tagsField },
              },
            ];

            const { processedColumns } = useTagColumns(columns);
            const renderer = processedColumns.value[0].slots?.default as any;

            // 模拟行数据：标签数据在 tagsField 字段
            const row = {
              [columnField]: "单元格值",
              [tagsField]: tagsData,
            };

            const result = renderer({ row });

            // 渲染结果应包含标签（children 数组长度 > 1）
            expect(result.children.length).toBeGreaterThan(1);
          }
        ),
        { numRuns: 100 }
      );
    });

    it("未指定 tags.field 时应从列的 field 读取标签数据", () => {
      fc.assert(
        fc.property(
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          fc.array(
            fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
            { minLength: 1, maxLength: 5 }
          ),
          (columnField, tagsData) => {
            const columns: ColumnConfigItem[] = [
              {
                field: columnField,
                title: "测试列",
                tags: {}, // 未指定 field
              },
            ];

            const { processedColumns } = useTagColumns(columns);
            const renderer = processedColumns.value[0].slots?.default as any;

            // 模拟行数据：标签数据在列的 field 字段
            const row = {
              [columnField]: tagsData,
            };

            const result = renderer({ row });

            // 渲染结果应包含标签
            expect(result.children.length).toBeGreaterThanOrEqual(
              tagsData.length
            );
          }
        ),
        { numRuns: 100 }
      );
    });

    it("tags.field 指向不存在的字段时应不渲染标签", () => {
      fc.assert(
        fc.property(
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          (columnField, nonExistentField) => {
            if (columnField === nonExistentField) return;

            const columns: ColumnConfigItem[] = [
              {
                field: columnField,
                title: "测试列",
                tags: { field: nonExistentField },
              },
            ];

            const { processedColumns } = useTagColumns(columns);
            const renderer = processedColumns.value[0].slots?.default as any;

            // 模拟行数据：没有 nonExistentField 字段
            const row = {
              [columnField]: "单元格值",
            };

            const result = renderer({ row });

            // 只应有单元格文本，没有标签
            // children 应只包含文本 span
            expect(result.children.length).toBe(1);
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  /**
   * **Feature: column-tags, Property 6: 数量限制正确性**
   * **Validates: Requirements 4.1, 4.2**
   *
   * _For any_ `tags.max` 配置值 N 和标签数组长度 M，显示的标签数量 SHALL 等于 min(N, M)，
   * 且当 M > N 时显示 "+{M-N}"
   */
  describe("Property 6: 数量限制正确性", () => {
    it("标签数量不超过 max 时应全部显示", () => {
      fc.assert(
        fc.property(
          // 列字段名
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          // 标签数据字段名
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          // 生成 max 值
          fc.integer({ min: 1, max: 10 }),
          // 生成不超过 max 的标签数组
          fc.array(
            fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
            { minLength: 1, maxLength: 10 }
          ),
          (columnField, tagsField, maxCount, tagsData) => {
            // 确保两个字段名不同
            if (columnField === tagsField) return;
            // 确保标签数量不超过 max
            const limitedTags = tagsData.slice(0, maxCount);

            const columns: ColumnConfigItem[] = [
              {
                field: columnField,
                title: "测试列",
                tags: { field: tagsField, max: maxCount },
              },
            ];

            const { processedColumns } = useTagColumns(columns);
            const renderer = processedColumns.value[0].slots?.default as any;

            const row = {
              [columnField]: "单元格值",
              [tagsField]: limitedTags,
            };

            const result = renderer({ row });

            // 应显示所有标签，没有 "+N" 省略提示
            // children = 1 (单元格文本) + 标签数量
            expect(result.children.length).toBe(1 + limitedTags.length);
          }
        ),
        { numRuns: 100 }
      );
    });

    it("标签数量超过 max 时应显示 max 个标签加省略提示", () => {
      fc.assert(
        fc.property(
          // 列字段名
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          // 标签数据字段名
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          // 生成 max 值
          fc.integer({ min: 1, max: 5 }),
          // 生成超过 max 的标签数组
          fc.array(
            fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
            { minLength: 6, maxLength: 15 }
          ),
          (columnField, tagsField, maxCount, tagsData) => {
            // 确保两个字段名不同
            if (columnField === tagsField) return;

            const columns: ColumnConfigItem[] = [
              {
                field: columnField,
                title: "测试列",
                tags: { field: tagsField, max: maxCount },
              },
            ];

            const { processedColumns } = useTagColumns(columns);
            const renderer = processedColumns.value[0].slots?.default as any;

            const row = {
              [columnField]: "单元格值",
              [tagsField]: tagsData,
            };

            const result = renderer({ row });

            // 应显示 1 (单元格文本) + max 个标签 + 1 个省略提示
            expect(result.children.length).toBe(1 + maxCount + 1);

            // 最后一个元素应是省略提示
            const lastChild = result.children[result.children.length - 1];
            const hiddenCount = tagsData.length - maxCount;
            // 检查省略提示的内容（Vue VNode children 可能是函数、对象或直接值）
            let childContent: any;
            if (typeof lastChild.children === "function") {
              childContent = lastChild.children();
            } else if (
              lastChild.children &&
              typeof lastChild.children === "object" &&
              "default" in lastChild.children
            ) {
              childContent = lastChild.children.default();
            } else {
              childContent = lastChild.children;
            }
            expect(childContent).toBe(`+${hiddenCount}`);
          }
        ),
        { numRuns: 100 }
      );
    });

    it("未配置 max 时应显示所有标签", () => {
      fc.assert(
        fc.property(
          // 列字段名
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          // 标签数据字段名
          fc
            .string({ minLength: 1, maxLength: 20 })
            .filter((s) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(s)),
          fc.array(
            fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
            { minLength: 1, maxLength: 20 }
          ),
          (columnField, tagsField, tagsData) => {
            // 确保两个字段名不同
            if (columnField === tagsField) return;

            const columns: ColumnConfigItem[] = [
              {
                field: columnField,
                title: "测试列",
                tags: { field: tagsField }, // 未配置 max
              },
            ];

            const { processedColumns } = useTagColumns(columns);
            const renderer = processedColumns.value[0].slots?.default as any;

            const row = {
              [columnField]: "单元格值",
              [tagsField]: tagsData,
            };

            const result = renderer({ row });

            // 应显示 1 (单元格文本) + 所有标签
            expect(result.children.length).toBe(1 + tagsData.length);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
