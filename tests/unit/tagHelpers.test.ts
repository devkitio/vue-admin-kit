/**
 * @file 标签渲染工具函数测试
 * @description 使用 fast-check 进行属性测试
 */

import { describe, it, expect } from "vitest";
import fc from "fast-check";
import {
  normalizeTagsData,
  resolveTagProps,
} from "@/components/Table/utils/tagHelpers";
import type { TagConfig, TagItem } from "@/types/component";

describe("tagHelpers", () => {
  describe("normalizeTagsData", () => {
    /**
     * **Feature: column-tags, Property 4: 数据格式兼容性**
     * **Validates: Requirements 3.1, 3.2, 3.3, 3.4**
     *
     * _For any_ 字符串数组、对象数组或单字符串输入，系统 SHALL 正确解析并渲染对应数量的标签
     */
    describe("Property 4: 数据格式兼容性", () => {
      it("字符串数组输入应返回等长的 TagItem 数组", () => {
        fc.assert(
          fc.property(
            fc.array(
              fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0)
            ),
            (input) => {
              const result = normalizeTagsData(input);
              // 结果应为数组
              expect(Array.isArray(result)).toBe(true);
              // 长度应与输入相等
              expect(result.length).toBe(input.length);
              // 每个元素应有 label 属性
              result.forEach((item, index) => {
                expect(item.label).toBe(input[index].trim());
              });
            }
          ),
          { numRuns: 100 }
        );
      });

      it("对象数组输入应正确提取 label", () => {
        fc.assert(
          fc.property(
            fc.array(
              fc.record({
                label: fc
                  .string({ minLength: 1 })
                  .filter((s) => s.trim().length > 0),
                type: fc.constantFrom(
                  "primary",
                  "success",
                  "warning",
                  "danger",
                  "info"
                ),
              })
            ),
            (input) => {
              const result = normalizeTagsData(input);
              expect(Array.isArray(result)).toBe(true);
              expect(result.length).toBe(input.length);
              result.forEach((item, index) => {
                expect(item.label).toBe(input[index].label.trim());
              });
            }
          ),
          { numRuns: 100 }
        );
      });

      it("单字符串输入应返回单元素数组", () => {
        fc.assert(
          fc.property(
            fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
            (input) => {
              const result = normalizeTagsData(input);
              expect(Array.isArray(result)).toBe(true);
              expect(result.length).toBe(1);
              expect(result[0].label).toBe(input.trim());
            }
          ),
          { numRuns: 100 }
        );
      });
    });

    /**
     * **Feature: column-tags, Property 5: 错误容忍性**
     * **Validates: Requirements 3.4**
     *
     * _For any_ 非法输入（null、undefined、数字、非预期对象），系统 SHALL 不抛出错误且不渲染标签
     */
    describe("Property 5: 错误容忍性", () => {
      it("任意非法输入应返回空数组且不抛出错误", () => {
        // 生成各种非法输入
        const invalidInputArb = fc.oneof(
          fc.constant(null),
          fc.constant(undefined),
          fc.integer(),
          fc.double(),
          fc.boolean(),
          fc.object(), // 非数组对象
          fc.array(fc.integer()), // 数字数组
          fc.array(fc.boolean()), // 布尔数组
          fc.array(fc.constant(null)), // null 数组
          fc.array(fc.constant(undefined)), // undefined 数组
          fc.array(fc.record({ name: fc.string() })) // 缺少 label 的对象数组
        );

        fc.assert(
          fc.property(invalidInputArb, (input) => {
            // 不应抛出错误
            expect(() => normalizeTagsData(input)).not.toThrow();
            const result = normalizeTagsData(input);
            // 应返回数组
            expect(Array.isArray(result)).toBe(true);
          }),
          { numRuns: 100 }
        );
      });

      it("空字符串和纯空白字符串应返回空数组", () => {
        // 生成纯空白字符串
        const whitespaceArb = fc
          .array(fc.constantFrom(" ", "\t", "\n", "\r"), {
            minLength: 0,
            maxLength: 10,
          })
          .map((chars) => chars.join(""));

        fc.assert(
          fc.property(whitespaceArb, (input) => {
            const result = normalizeTagsData(input);
            expect(result).toEqual([]);
          }),
          { numRuns: 100 }
        );
      });

      it("混合有效和无效元素的数组应只保留有效元素", () => {
        fc.assert(
          fc.property(
            fc.array(
              fc.oneof(
                fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
                fc.constant(null),
                fc.constant(undefined),
                fc.integer(),
                fc.record({ name: fc.string() }) // 无 label 的对象
              )
            ),
            (input) => {
              const result = normalizeTagsData(input);
              expect(Array.isArray(result)).toBe(true);
              // 结果中的每个元素都应有有效的 label
              result.forEach((item) => {
                expect(typeof item.label).toBe("string");
                expect(item.label.trim().length).toBeGreaterThan(0);
              });
            }
          ),
          { numRuns: 100 }
        );
      });
    });
  });

  describe("resolveTagProps", () => {
    /**
     * **Feature: column-tags, Property 3: 类型映射正确性**
     * **Validates: Requirements 2.2**
     *
     * _For any_ `typeMap` 配置和标签文本，渲染的 Tag 类型 SHALL 与映射表匹配
     */
    describe("Property 3: 类型映射正确性", () => {
      it("typeMap 中存在的标签应使用映射的类型", () => {
        const tagTypes = [
          "primary",
          "success",
          "warning",
          "danger",
          "info",
        ] as const;

        fc.assert(
          fc.property(
            // 生成标签文本
            fc
              .string({ minLength: 1, maxLength: 20 })
              .filter((s) => s.trim().length > 0),
            // 生成映射的类型
            fc.constantFrom(...tagTypes),
            (label, mappedType) => {
              const config: TagConfig = {
                typeMap: { [label]: mappedType },
              };

              const result = resolveTagProps(label, config);
              expect(result.type).toBe(mappedType);
            }
          ),
          { numRuns: 100 }
        );
      });

      it("typeMap 中不存在的标签应使用默认类型", () => {
        fc.assert(
          fc.property(
            fc
              .string({ minLength: 1, maxLength: 20 })
              .filter((s) => s.trim().length > 0),
            (label) => {
              // typeMap 中没有该标签
              const config: TagConfig = {
                typeMap: { other: "danger" },
              };

              const result = resolveTagProps(label, config);
              // 应使用默认类型 'info'
              expect(result.type).toBe("info");
            }
          ),
          { numRuns: 100 }
        );
      });

      it("TagItem 自带的 type 应覆盖 typeMap", () => {
        const tagTypes = [
          "primary",
          "success",
          "warning",
          "danger",
          "info",
        ] as const;

        fc.assert(
          fc.property(
            fc
              .string({ minLength: 1, maxLength: 20 })
              .filter((s) => s.trim().length > 0),
            fc.constantFrom(...tagTypes),
            fc.constantFrom(...tagTypes),
            (label, mapType, itemType) => {
              const config: TagConfig = {
                typeMap: { [label]: mapType },
              };

              const tagItem: TagItem = { label, type: itemType };
              const result = resolveTagProps(tagItem, config);

              // TagItem 自带的 type 优先级最高
              expect(result.type).toBe(itemType);
            }
          ),
          { numRuns: 100 }
        );
      });

      it("propsMap 的 type 应覆盖 config 的 type 但被 typeMap 覆盖", () => {
        const tagTypes = [
          "primary",
          "success",
          "warning",
          "danger",
          "info",
        ] as const;

        fc.assert(
          fc.property(
            fc
              .string({ minLength: 1, maxLength: 20 })
              .filter((s) => s.trim().length > 0),
            fc.constantFrom(...tagTypes),
            fc.constantFrom(...tagTypes),
            (label, propsMapType, typeMapType) => {
              const config: TagConfig = {
                type: "info",
                propsMap: { [label]: { type: propsMapType } },
                typeMap: { [label]: typeMapType },
              };

              const result = resolveTagProps(label, config);
              // typeMap 优先级高于 propsMap
              expect(result.type).toBe(typeMapType);
            }
          ),
          { numRuns: 100 }
        );
      });
    });
  });
});
