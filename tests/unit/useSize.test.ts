import { describe, it, expect, beforeEach } from "vitest";
import { useSize } from "@/components/PageTemplate/hooks/useSize";
import {
  providePageTemplateConfig,
  resetPageTemplateConfig,
} from "@/components/PageTemplate/config";

describe("useSize", () => {
  beforeEach(() => {
    resetPageTemplateConfig();
  });

  it("默认应返回 default", () => {
    const { formItemSize } = useSize();
    expect(formItemSize.value).toBe("default");
  });

  it("配置 small 应返回 small", () => {
    providePageTemplateConfig({
      ui: { formItemSize: "small" },
    });

    const { formItemSize } = useSize();
    expect(formItemSize.value).toBe("small");
  });

  it("配置 large 应返回 large", () => {
    providePageTemplateConfig({
      ui: { formItemSize: "large" },
    });

    const { formItemSize } = useSize();
    expect(formItemSize.value).toBe("large");
  });

  it("应支持 getter 函数", () => {
    let currentSize: "small" | "default" | "large" = "small";
    providePageTemplateConfig({
      ui: { formItemSize: () => currentSize },
    });

    const { formItemSize } = useSize();
    expect(formItemSize.value).toBe("small");

    // 修改外部状态
    currentSize = "large";
    // 重新获取（模拟响应式更新）
    const { formItemSize: newSize } = useSize();
    expect(newSize.value).toBe("large");
  });

  it("无效值应返回 default", () => {
    providePageTemplateConfig({
      ui: { formItemSize: "invalid" as any },
    });

    const { formItemSize } = useSize();
    expect(formItemSize.value).toBe("default");
  });
});
