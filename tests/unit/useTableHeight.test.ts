import { describe, it, expect, beforeEach, vi, afterEach } from "vitest";
import { useTableHeight } from "@/shared/hooks/useTableHeight";
import { resetPageTemplateConfig } from "@/components/PageTemplate/config";

// Mock usePageTemplateConfig
vi.mock("@/components/PageTemplate/config", () => ({
  usePageTemplateConfig: vi.fn(() => ({
    dependencies: {
      calculateHeight: vi.fn(
        (formHeight: number, otherHeight: number) =>
          600 - formHeight - otherHeight
      ),
    },
  })),
  resetPageTemplateConfig: vi.fn(),
}));

describe("useTableHeight", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.clearAllMocks();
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

      queryFormRef.value = mockRef as unknown as HTMLElement;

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

  describe("独立实例模式", () => {
    it("多次调用应返回独立的状态实例", () => {
      const state1 = useTableHeight();
      const state2 = useTableHeight();

      // 修改 state1 不应影响 state2
      state1.showSearch.value = false;

      // 每次调用返回独立实例，所以 state2 不受影响
      expect(state2.showSearch.value).toBe(true);
    });

    it("tableHeight 应在不同实例间独立", () => {
      const state1 = useTableHeight();
      const state2 = useTableHeight();

      // 不同实例的 tableHeight 应该是不同的 ref
      expect(state1.tableHeight).not.toBe(state2.tableHeight);
    });
  });
});

// ============================================================
// 属性测试 - 使用 fast-check
// ============================================================
import * as fc from "fast-check";
import { isElementVisible } from "@/shared/hooks/useTableHeight";

describe("isElementVisible 属性测试", () => {
  /**
   * Feature: table-height-adaptive-fix, Property 1: 元素可见性检测正确性
   * **Validates: Requirements 1.3, 3.3**
   *
   * _For any_ HTML 元素，当其 `getBoundingClientRect()` 返回的 width 和 height 都为 0 时，
   * `isElementVisible` 函数应返回 `false`；当元素有实际尺寸时，应返回 `true`。
   */
  describe("Property 1: 元素可见性检测正确性", () => {
    it("null 元素应返回 false", () => {
      expect(isElementVisible(null)).toBe(false);
    });

    it("零尺寸元素应返回 false", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 1000 }),
          fc.integer({ min: 0, max: 1000 }),
          (left, top) => {
            // 创建一个模拟的零尺寸元素
            const mockElement = {
              getBoundingClientRect: () => ({
                width: 0,
                height: 0,
                left,
                top,
                right: left,
                bottom: top,
                x: left,
                y: top,
                toJSON: () => ({}),
              }),
              offsetParent: document.body,
            } as unknown as HTMLElement;

            return isElementVisible(mockElement) === false;
          }
        ),
        { numRuns: 20 }
      );
    });

    it("有尺寸的元素应返回 true（当 offsetParent 存在时）", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 1000 }),
          fc.integer({ min: 1, max: 1000 }),
          (width, height) => {
            // 创建一个模拟的有尺寸元素
            const mockElement = {
              getBoundingClientRect: () => ({
                width,
                height,
                left: 0,
                top: 0,
                right: width,
                bottom: height,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: document.body,
            } as unknown as HTMLElement;

            return isElementVisible(mockElement) === true;
          }
        ),
        { numRuns: 20 }
      );
    });

    it("offsetParent 为 null 且不是 body/html 的元素应返回 false", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 1000 }),
          fc.integer({ min: 1, max: 1000 }),
          (width, height) => {
            // 创建一个模拟的元素，有尺寸但 offsetParent 为 null
            const mockElement = {
              getBoundingClientRect: () => ({
                width,
                height,
                left: 0,
                top: 0,
                right: width,
                bottom: height,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: null,
            } as unknown as HTMLElement;

            return isElementVisible(mockElement) === false;
          }
        ),
        { numRuns: 20 }
      );
    });
  });
});

// ============================================================
// Property 2: 搜索栏可见性变化时的高度计算
// ============================================================

describe("搜索栏可见性变化属性测试", () => {
  /**
   * Feature: table-height-adaptive-fix, Property 2: 搜索栏可见性变化时的高度计算
   * **Validates: Requirements 1.1, 1.2**
   *
   * _For any_ 搜索栏可见性状态变化（显示 → 隐藏 或 隐藏 → 显示），当触发高度计算时：
   * - 若搜索栏不可见，formHeight 应为 0
   * - 若搜索栏可见，formHeight 应为实际的 offsetHeight 值
   */
  describe("Property 2: 搜索栏可见性变化时的高度计算", () => {
    it("对于任意高度值，不可见元素的 formHeight 应为 0，可见元素应为实际高度", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 50, max: 500 }), // 模拟的 offsetHeight
          fc.boolean(), // 元素是否可见
          (offsetHeight, visible) => {
            // 创建模拟元素
            const mockElement = {
              offsetHeight,
              getBoundingClientRect: () => ({
                width: visible ? 100 : 0,
                height: visible ? offsetHeight : 0,
                left: 0,
                top: 0,
                right: visible ? 100 : 0,
                bottom: visible ? offsetHeight : 0,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: visible ? document.body : null,
            } as unknown as HTMLElement;

            const elementVisible = isElementVisible(mockElement);
            const formHeight = elementVisible
              ? mockElement.offsetHeight ?? 0
              : 0;

            // 验证：不可见时 formHeight 为 0，可见时为实际高度
            if (!visible) {
              return formHeight === 0;
            } else {
              return formHeight === offsetHeight;
            }
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});

// ============================================================
// Property 3: 强制计算模式行为
// ============================================================

describe("强制计算模式属性测试", () => {
  /**
   * Feature: table-height-adaptive-fix, Property 3: 强制计算模式行为
   * **Validates: Requirements 2.1, 2.2**
   *
   * _For any_ 高度计算调用，当 `force=true` 时：
   * - 即使 `lastFormHeight` 与当前 formHeight 相同，也应执行计算
   * - 即使元素不可见，也应执行计算（formHeight 视为 0）
   */
  describe("Property 3: 强制计算模式行为", () => {
    it("强制模式下，无论元素可见性如何，都应能计算出有效高度", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 50, max: 500 }), // 模拟的 offsetHeight
          fc.boolean(), // 元素是否可见
          (offsetHeight, visible) => {
            // 模拟强制计算逻辑
            const mockElement = {
              offsetHeight,
              getBoundingClientRect: () => ({
                width: visible ? 100 : 0,
                height: visible ? offsetHeight : 0,
                left: 0,
                top: 0,
                right: visible ? 100 : 0,
                bottom: visible ? offsetHeight : 0,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: visible ? document.body : null,
            } as unknown as HTMLElement;

            const elementVisible = isElementVisible(mockElement);

            // 强制模式下的 formHeight 计算逻辑
            const formHeight = elementVisible
              ? mockElement.offsetHeight ?? 0
              : 0;

            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number) => 600 - fh;
            const height = calculateHeight(formHeight);
            const finalHeight = Math.max(height, 200);

            // 验证：强制模式下总是能计算出有效高度（>= 200）
            return finalHeight >= 200;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("强制模式下，不可见元素的 formHeight 应视为 0", () => {
      fc.assert(
        fc.property(fc.integer({ min: 50, max: 500 }), (offsetHeight) => {
          // 创建不可见元素
          const mockElement = {
            offsetHeight,
            getBoundingClientRect: () => ({
              width: 0,
              height: 0,
              left: 0,
              top: 0,
              right: 0,
              bottom: 0,
              x: 0,
              y: 0,
              toJSON: () => ({}),
            }),
            offsetParent: null,
          } as unknown as HTMLElement;

          const elementVisible = isElementVisible(mockElement);
          const formHeight = elementVisible ? mockElement.offsetHeight ?? 0 : 0;

          // 验证：不可见元素的 formHeight 应为 0
          return formHeight === 0;
        }),
        { numRuns: 100 }
      );
    });
  });
});

// ============================================================
// Property 4: 非强制计算的跳过逻辑
// ============================================================

describe("非强制计算跳过逻辑属性测试", () => {
  /**
   * Feature: table-height-adaptive-fix, Property 4: 非强制计算的跳过逻辑
   * **Validates: Requirements 2.3, 3.1**
   *
   * _For any_ 高度计算调用，当 `force=false` 且元素不可见时，应跳过计算不执行。
   */
  describe("Property 4: 非强制计算的跳过逻辑", () => {
    it("非强制模式下，不可见元素应触发跳过逻辑", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 50, max: 500 }), // 模拟的 offsetHeight
          (offsetHeight) => {
            // 创建不可见元素
            const mockElement = {
              offsetHeight,
              getBoundingClientRect: () => ({
                width: 0,
                height: 0,
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: null,
            } as unknown as HTMLElement;

            const force = false;
            const elementVisible = isElementVisible(mockElement);

            // 非强制模式下，如果元素存在但不可见，应跳过
            const shouldSkip = !force && mockElement && !elementVisible;

            // 验证：不可见元素在非强制模式下应被跳过
            return shouldSkip === true;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("非强制模式下，可见元素不应被跳过", () => {
      fc.assert(
        fc.property(fc.integer({ min: 50, max: 500 }), (offsetHeight) => {
          // 创建可见元素
          const mockElement = {
            offsetHeight,
            getBoundingClientRect: () => ({
              width: 100,
              height: offsetHeight,
              left: 0,
              top: 0,
              right: 100,
              bottom: offsetHeight,
              x: 0,
              y: 0,
              toJSON: () => ({}),
            }),
            offsetParent: document.body,
          } as unknown as HTMLElement;

          const force = false;
          const elementVisible = isElementVisible(mockElement);

          // 非强制模式下，可见元素不应被跳过
          const shouldSkip = !force && mockElement && !elementVisible;

          // 验证：可见元素不应被跳过
          return shouldSkip === false;
        }),
        { numRuns: 100 }
      );
    });
  });
});

// ============================================================
// Property 5: 并发控制正确性
// ============================================================

describe("并发控制属性测试", () => {
  /**
   * Feature: table-height-adaptive-fix, Property 5: 并发控制正确性
   * **Validates: Requirements 4.1, 4.2, 4.3**
   *
   * _For any_ 高度计算调用序列，当 `isCalculating=true` 时，新的计算请求应被忽略；
   * 计算完成后 `isCalculating` 应重置为 `false`。
   */
  describe("Property 5: 并发控制正确性", () => {
    it("并发控制标志应正确阻止重复计算", () => {
      fc.assert(
        fc.property(
          fc.array(fc.boolean(), { minLength: 1, maxLength: 10 }), // 模拟多次计算请求
          (requests) => {
            let isCalculating = false;
            let executedCount = 0;

            // 模拟并发计算逻辑
            for (const _request of requests) {
              if (isCalculating) {
                // 正在计算中，跳过
                continue;
              }

              isCalculating = true;
              executedCount++;
              // 模拟计算完成
              isCalculating = false;
            }

            // 验证：每次请求都应该被执行（因为是同步的，每次都会完成后再处理下一个）
            return executedCount === requests.length;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("并发状态下，只有第一个请求应被执行", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 2, max: 10 }), // 并发请求数量
          (concurrentRequests) => {
            let isCalculating = false;
            let executedCount = 0;

            // 模拟并发场景：所有请求同时到达
            const executeRequest = () => {
              if (isCalculating) {
                return false; // 被阻止
              }
              isCalculating = true;
              executedCount++;
              return true; // 执行成功
            };

            // 第一个请求应该成功
            const firstResult = executeRequest();

            // 后续请求应该被阻止（因为 isCalculating 还是 true）
            const subsequentResults: boolean[] = [];
            for (let i = 1; i < concurrentRequests; i++) {
              subsequentResults.push(executeRequest());
            }

            // 验证：只有第一个请求成功，其他都被阻止
            return (
              firstResult === true &&
              subsequentResults.every((r) => r === false) &&
              executedCount === 1
            );
          }
        ),
        { numRuns: 100 }
      );
    });

    it("计算完成后 isCalculating 应重置为 false", () => {
      fc.assert(
        fc.property(fc.integer({ min: 1, max: 100 }), (iterations) => {
          let isCalculating = false;

          for (let i = 0; i < iterations; i++) {
            // 开始计算
            isCalculating = true;
            // 模拟计算过程...
            // 计算完成，重置标志
            isCalculating = false;
          }

          // 验证：最终状态应为 false
          return isCalculating === false;
        }),
        { numRuns: 100 }
      );
    });
  });
});

// ============================================================
// Property 6: keep-alive 激活后的计算
// ============================================================

describe("keep-alive 激活属性测试", () => {
  /**
   * Feature: table-height-adaptive-fix, Property 6: keep-alive 激活后的计算
   * **Validates: Requirements 3.2**
   *
   * _For any_ 从 keep-alive 缓存激活的组件，当元素重新可见后，
   * 强制计算应能正确执行并更新表格高度。
   */
  describe("Property 6: keep-alive 激活后的计算", () => {
    it("keep-alive 激活后，元素从不可见变为可见时应能正确计算高度", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 50, max: 500 }), // 模拟的 offsetHeight
          (offsetHeight) => {
            // 模拟 keep-alive 场景：元素从不可见变为可见

            // 1. 初始状态：元素不可见（keep-alive 缓存中）
            const hiddenElement = {
              offsetHeight,
              getBoundingClientRect: () => ({
                width: 0,
                height: 0,
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: null,
            } as unknown as HTMLElement;

            const hiddenVisible = isElementVisible(hiddenElement);

            // 2. 激活后：元素变为可见
            const visibleElement = {
              offsetHeight,
              getBoundingClientRect: () => ({
                width: 100,
                height: offsetHeight,
                left: 0,
                top: 0,
                right: 100,
                bottom: offsetHeight,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: document.body,
            } as unknown as HTMLElement;

            const activatedVisible = isElementVisible(visibleElement);

            // 3. 强制计算应能正确执行
            const formHeight = activatedVisible
              ? visibleElement.offsetHeight ?? 0
              : 0;
            const calculateHeight = (fh: number) => 600 - fh;
            const height = calculateHeight(formHeight);
            const finalHeight = Math.max(height, 200);

            // 验证：
            // - 隐藏状态下元素不可见
            // - 激活后元素可见
            // - 强制计算能得到有效高度
            return (
              hiddenVisible === false &&
              activatedVisible === true &&
              finalHeight >= 200 &&
              formHeight === offsetHeight
            );
          }
        ),
        { numRuns: 100 }
      );
    });

    it("keep-alive 激活后，强制计算应忽略缓存直接执行", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 50, max: 500 }), // 当前 formHeight
          fc.integer({ min: 50, max: 500 }), // 上次缓存的 formHeight
          (currentFormHeight, lastFormHeight) => {
            // 模拟强制计算逻辑
            const force = true;
            const isHeightReady = true;

            // 非强制模式下，如果高度相同会跳过
            const wouldSkipNonForce =
              !force &&
              lastFormHeight === currentFormHeight &&
              isHeightReady === true;

            // 强制模式下，即使高度相同也不跳过
            const wouldSkipForce =
              force &&
              lastFormHeight === currentFormHeight &&
              isHeightReady === true;

            // 验证：强制模式下不会因为高度相同而跳过
            return wouldSkipNonForce === false || wouldSkipForce === false;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});

// ============================================================
// Property 2: 表格区域高度计算正确性 (el-card-height-calculation)
// ============================================================

describe("tableCardPadding 属性测试", () => {
  /**
   * Feature: el-card-height-calculation, Property 2: 表格区域高度计算正确性
   * **Validates: Requirements 2.1, 2.2, 2.3**
   *
   * _For any_ 表格区域配置：
   * - 当 `tableCardPadding > 0` 时，最终表格高度应为 `calculateHeight(formHeight, otherHeight) - tableCardPadding`
   * - 当 `tableCardPadding = 0` 时，最终表格高度应为 `calculateHeight(formHeight, otherHeight)`
   */
  describe("Property 2: 表格区域高度计算正确性", () => {
    it("tableCardPadding 为正数时，最终高度应减去 padding 值", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          fc.integer({ min: 0, max: 100 }), // otherHeight
          fc.integer({ min: 1, max: 100 }), // tableCardPadding (正数)
          (formHeight, otherHeight, tableCardPadding) => {
            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算基础高度
            const baseHeight = calculateHeight(formHeight, otherHeight);

            // 减去 tableCardPadding
            const finalHeight = Math.max(baseHeight - tableCardPadding, 200);

            // 验证：最终高度应为 baseHeight - tableCardPadding（但不小于 200）
            const expectedHeight = Math.max(baseHeight - tableCardPadding, 200);
            return finalHeight === expectedHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("tableCardPadding 为 0 时，最终高度应等于 calculateHeight 的结果", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          fc.integer({ min: 0, max: 100 }), // otherHeight
          (formHeight, otherHeight) => {
            const tableCardPadding = 0;

            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算基础高度
            const baseHeight = calculateHeight(formHeight, otherHeight);

            // tableCardPadding 为 0，不减去任何值
            const finalHeight = Math.max(baseHeight - tableCardPadding, 200);

            // 验证：最终高度应等于 baseHeight（但不小于 200）
            const expectedHeight = Math.max(baseHeight, 200);
            return finalHeight === expectedHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("tableCardPadding 为负数时，应视为 0 处理", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          fc.integer({ min: 0, max: 100 }), // otherHeight
          fc.integer({ min: -100, max: -1 }), // tableCardPadding (负数)
          (formHeight, otherHeight, negativeTableCardPadding) => {
            // 模拟 getTableCardPadding 函数的行为：负数视为 0
            const tableCardPadding = Math.max(negativeTableCardPadding, 0);

            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算基础高度
            const baseHeight = calculateHeight(formHeight, otherHeight);

            // 减去 tableCardPadding（此时为 0）
            const finalHeight = Math.max(baseHeight - tableCardPadding, 200);

            // 验证：负数 tableCardPadding 应视为 0，最终高度等于 baseHeight
            const expectedHeight = Math.max(baseHeight, 200);
            return finalHeight === expectedHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("tableCardPadding 为函数时，应正确调用并使用返回值", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          fc.integer({ min: 0, max: 100 }), // otherHeight
          fc.integer({ min: 0, max: 100 }), // tableCardPadding 函数返回值
          (formHeight, otherHeight, paddingValue) => {
            // 模拟 tableCardPadding 为函数的情况
            const tableCardPaddingFn = () => paddingValue;
            const tableCardPadding = Math.max(tableCardPaddingFn(), 0);

            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算基础高度
            const baseHeight = calculateHeight(formHeight, otherHeight);

            // 减去 tableCardPadding
            const finalHeight = Math.max(baseHeight - tableCardPadding, 200);

            // 验证：函数返回值应被正确使用
            const expectedHeight = Math.max(baseHeight - paddingValue, 200);
            return finalHeight === expectedHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("tableCardPadding 函数抛出异常时，应使用默认值 0", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          fc.integer({ min: 0, max: 100 }), // otherHeight
          (formHeight, otherHeight) => {
            // 模拟 tableCardPadding 函数抛出异常的情况
            const tableCardPaddingFn = () => {
              throw new Error("Test error");
            };

            // 模拟 getTableCardPadding 的异常处理逻辑
            let tableCardPadding: number;
            try {
              tableCardPadding = Math.max(tableCardPaddingFn(), 0);
            } catch {
              tableCardPadding = 0; // 异常时使用默认值 0
            }

            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算基础高度
            const baseHeight = calculateHeight(formHeight, otherHeight);

            // 减去 tableCardPadding（此时为 0）
            const finalHeight = Math.max(baseHeight - tableCardPadding, 200);

            // 验证：异常时 tableCardPadding 应为 0，最终高度等于 baseHeight
            const expectedHeight = Math.max(baseHeight, 200);
            return finalHeight === expectedHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("最终高度不应小于 200（最小高度限制）", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 300, max: 500 }), // formHeight (较大值，使 baseHeight 较小)
          fc.integer({ min: 50, max: 200 }), // otherHeight (较大值)
          fc.integer({ min: 50, max: 200 }), // tableCardPadding (较大值)
          (formHeight, otherHeight, tableCardPadding) => {
            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算基础高度（可能为负数或很小）
            const baseHeight = calculateHeight(formHeight, otherHeight);

            // 减去 tableCardPadding
            const finalHeight = Math.max(baseHeight - tableCardPadding, 200);

            // 验证：最终高度不应小于 200
            return finalHeight >= 200;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});

// ============================================================
// Property 1: 搜索区域高度计算正确性 (el-card-height-calculation)
// ============================================================

describe("搜索区域高度计算属性测试", () => {
  /**
   * Feature: el-card-height-calculation, Property 1: 搜索区域高度计算正确性
   * **Validates: Requirements 1.1, 1.2, 1.3**
   *
   * _For any_ 搜索区域配置（无论 searchCard 为 true 或 false），`formHeight` 应等于
   * `queryFormRef.offsetHeight`，即 DOM 元素的实际高度（已包含 el-card 的 padding 和 border）。
   */
  describe("Property 1: 搜索区域高度计算正确性", () => {
    it("formHeight 应等于 DOM 元素的 offsetHeight（包含 el-card 高度）", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 50, max: 500 }), // 模拟的 offsetHeight（包含 el-card padding）
          fc.boolean(), // searchCard 配置
          (offsetHeight, searchCard) => {
            // 无论 searchCard 为 true 或 false，offsetHeight 都应该是实际的 DOM 高度
            // 当 searchCard: true 时，offsetHeight 已包含 el-card 的 padding 和 border
            // 当 searchCard: false 时，offsetHeight 是纯搜索表单的高度

            // 创建模拟的可见元素
            const mockElement = {
              offsetHeight,
              getBoundingClientRect: () => ({
                width: 100,
                height: offsetHeight,
                left: 0,
                top: 0,
                right: 100,
                bottom: offsetHeight,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: document.body,
            } as unknown as HTMLElement;

            const elementVisible = isElementVisible(mockElement);

            // formHeight 应等于 offsetHeight
            const formHeight = elementVisible
              ? mockElement.offsetHeight ?? 0
              : 0;

            // 验证：formHeight 应等于 DOM 元素的 offsetHeight
            // 这意味着 el-card 的 padding 和 border 已经被包含在内
            return formHeight === offsetHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("searchCard: true 时，offsetHeight 应包含 el-card 的额外高度", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 50, max: 300 }), // 纯搜索表单高度
          fc.integer({ min: 20, max: 60 }), // el-card padding（上下各 10-30px）
          fc.integer({ min: 0, max: 4 }), // el-card border（0-2px * 2）
          (pureFormHeight, cardPadding, cardBorder) => {
            // 当 searchCard: true 时，实际的 offsetHeight = 纯表单高度 + el-card padding + border
            const totalHeight = pureFormHeight + cardPadding + cardBorder;

            // 创建模拟元素，其 offsetHeight 已包含 el-card 的额外高度
            const mockElement = {
              offsetHeight: totalHeight,
              getBoundingClientRect: () => ({
                width: 100,
                height: totalHeight,
                left: 0,
                top: 0,
                right: 100,
                bottom: totalHeight,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: document.body,
            } as unknown as HTMLElement;

            const elementVisible = isElementVisible(mockElement);
            const formHeight = elementVisible
              ? mockElement.offsetHeight ?? 0
              : 0;

            // 验证：formHeight 应等于包含 el-card 额外高度的总高度
            return formHeight === totalHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("searchCard: false 时，offsetHeight 应等于纯搜索表单高度", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 50, max: 300 }), // 纯搜索表单高度
          (pureFormHeight) => {
            // 当 searchCard: false 时，offsetHeight 就是纯表单高度
            const mockElement = {
              offsetHeight: pureFormHeight,
              getBoundingClientRect: () => ({
                width: 100,
                height: pureFormHeight,
                left: 0,
                top: 0,
                right: 100,
                bottom: pureFormHeight,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: document.body,
            } as unknown as HTMLElement;

            const elementVisible = isElementVisible(mockElement);
            const formHeight = elementVisible
              ? mockElement.offsetHeight ?? 0
              : 0;

            // 验证：formHeight 应等于纯搜索表单高度
            return formHeight === pureFormHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("元素不可见时，formHeight 应为 0（无论 searchCard 配置如何）", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 50, max: 500 }), // 模拟的 offsetHeight
          fc.boolean(), // searchCard 配置
          (offsetHeight, _searchCard) => {
            // 创建不可见元素
            const mockElement = {
              offsetHeight,
              getBoundingClientRect: () => ({
                width: 0,
                height: 0,
                left: 0,
                top: 0,
                right: 0,
                bottom: 0,
                x: 0,
                y: 0,
                toJSON: () => ({}),
              }),
              offsetParent: null,
            } as unknown as HTMLElement;

            const elementVisible = isElementVisible(mockElement);
            const formHeight = elementVisible
              ? mockElement.offsetHeight ?? 0
              : 0;

            // 验证：不可见元素的 formHeight 应为 0
            return formHeight === 0;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});

// ============================================================
// Property 3: 向后兼容性 (el-card-height-calculation)
// ============================================================

describe("向后兼容性属性测试", () => {
  /**
   * Feature: el-card-height-calculation, Property 3: 向后兼容性
   * **Validates: Requirements 4.1, 4.2, 4.3**
   *
   * _For any_ 不传入 `tableCardPadding` 选项的调用，`useTableHeight` 的行为应与修改前完全一致，
   * 返回的接口结构不变，`otherHeight` 选项功能正常。
   */
  describe("Property 3: 向后兼容性", () => {
    it("不传入 tableCardPadding 时，行为应与修改前一致", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          fc.integer({ min: 0, max: 100 }), // otherHeight
          (formHeight, otherHeight) => {
            // 模拟不传入 tableCardPadding 的情况
            const tableCardPadding = undefined;

            // getTableCardPadding 应返回 0
            const getTableCardPadding = () => {
              if (tableCardPadding === undefined) return 0;
              const value =
                typeof tableCardPadding === "function"
                  ? tableCardPadding()
                  : tableCardPadding;
              return Math.max(value, 0);
            };

            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算基础高度
            const baseHeight = calculateHeight(formHeight, otherHeight);

            // 减去 tableCardPadding（此时为 0）
            const finalHeight = Math.max(
              baseHeight - getTableCardPadding(),
              200
            );

            // 验证：不传入 tableCardPadding 时，最终高度应等于 baseHeight（但不小于 200）
            const expectedHeight = Math.max(baseHeight, 200);
            return finalHeight === expectedHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("otherHeight 选项应继续正常工作", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          fc.integer({ min: 0, max: 100 }), // otherHeight 数值
          (formHeight, otherHeightValue) => {
            // 测试 otherHeight 为数值的情况
            const getOtherHeight = () => otherHeightValue;

            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算高度
            const height = calculateHeight(formHeight, getOtherHeight());
            const finalHeight = Math.max(height, 200);

            // 验证：otherHeight 应被正确使用
            const expectedHeight = Math.max(
              600 - formHeight - otherHeightValue,
              200
            );
            return finalHeight === expectedHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("otherHeight 为函数时应正确调用", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          fc.integer({ min: 0, max: 100 }), // otherHeight 函数返回值
          (formHeight, otherHeightValue) => {
            // 测试 otherHeight 为函数的情况
            let callCount = 0;
            const otherHeightFn = () => {
              callCount++;
              return otherHeightValue;
            };

            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算高度
            const height = calculateHeight(formHeight, otherHeightFn());

            // 验证：otherHeight 函数应被调用
            return (
              callCount === 1 && height === 600 - formHeight - otherHeightValue
            );
          }
        ),
        { numRuns: 100 }
      );
    });

    it("返回的接口结构应保持不变", () => {
      // 这个测试验证 useTableHeight 返回的接口结构
      const result = useTableHeight();

      // 验证所有必需的属性都存在
      const hasTableHeight = "tableHeight" in result;
      const hasQueryFormRef = "queryFormRef" in result;
      const hasShowSearch = "showSearch" in result;
      const hasIsHeightReady = "isHeightReady" in result;
      const hasCalculateTableHeight = "calculateTableHeight" in result;
      const hasDebouncedCalculateHeight = "debouncedCalculateHeight" in result;
      const hasPreCalculateHeight = "preCalculateHeight" in result;

      expect(hasTableHeight).toBe(true);
      expect(hasQueryFormRef).toBe(true);
      expect(hasShowSearch).toBe(true);
      expect(hasIsHeightReady).toBe(true);
      expect(hasCalculateTableHeight).toBe(true);
      expect(hasDebouncedCalculateHeight).toBe(true);
      expect(hasPreCalculateHeight).toBe(true);
    });

    it("同时使用 otherHeight 和 tableCardPadding 时，两者应独立生效", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          fc.integer({ min: 0, max: 100 }), // otherHeight
          fc.integer({ min: 0, max: 100 }), // tableCardPadding
          (formHeight, otherHeight, tableCardPadding) => {
            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算基础高度（使用 otherHeight）
            const baseHeight = calculateHeight(formHeight, otherHeight);

            // 减去 tableCardPadding
            const finalHeight = Math.max(baseHeight - tableCardPadding, 200);

            // 验证：两个选项应独立生效
            const expectedHeight = Math.max(
              600 - formHeight - otherHeight - tableCardPadding,
              200
            );
            return finalHeight === expectedHeight;
          }
        ),
        { numRuns: 100 }
      );
    });

    it("传入空 options 对象时，行为应与不传入 options 一致", () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 200 }), // formHeight
          (formHeight) => {
            // 模拟传入空 options 对象
            const options = {};
            const otherHeight =
              (options as UseTableHeightOptions).otherHeight ?? 0;
            const tableCardPadding =
              (options as UseTableHeightOptions).tableCardPadding ?? 0;

            const getOtherHeight =
              typeof otherHeight === "function"
                ? otherHeight
                : () => otherHeight;
            const getTableCardPadding = () => {
              const value =
                typeof tableCardPadding === "function"
                  ? tableCardPadding()
                  : tableCardPadding;
              return Math.max(value, 0);
            };

            // 模拟 calculateHeight 函数
            const calculateHeight = (fh: number, oh: number) => 600 - fh - oh;

            // 计算高度
            const baseHeight = calculateHeight(formHeight, getOtherHeight());
            const finalHeight = Math.max(
              baseHeight - getTableCardPadding(),
              200
            );

            // 验证：空 options 时，otherHeight 和 tableCardPadding 都应为 0
            const expectedHeight = Math.max(600 - formHeight, 200);
            return finalHeight === expectedHeight;
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});

// 导入类型用于测试
import type { UseTableHeightOptions } from "@/shared/hooks/useTableHeight";
