import { describe, it, expect, beforeEach } from "vitest";
import {
  providePageTemplateConfig,
  usePageTemplateConfig,
  resetPageTemplateConfig,
} from "@/components/PageTemplate/config";

describe("PageTemplate config", () => {
  beforeEach(() => {
    // 每个测试前重置配置
    resetPageTemplateConfig();
  });

  describe("usePageTemplateConfig", () => {
    it("应返回默认配置", () => {
      const config = usePageTemplateConfig();
      expect(config.dict.preload).toBe(true);
      expect(config.dict.cacheTime).toBe(24 * 60 * 60 * 1000);
      expect(config.dict.timeout).toBe(5000);
      expect(config.dict.retryCount).toBe(2);
      expect(config.ui.formItemSize).toBe("default");
      expect(config.dependencies).toEqual({});
    });
  });

  describe("providePageTemplateConfig", () => {
    it("应合并字典配置", () => {
      providePageTemplateConfig({
        dict: {
          preload: false,
          commonTypes: ["status", "type"],
        },
      });

      const config = usePageTemplateConfig();
      expect(config.dict.preload).toBe(false);
      expect(config.dict.commonTypes).toEqual(["status", "type"]);
      // 未覆盖的保持默认值
      expect(config.dict.cacheTime).toBe(24 * 60 * 60 * 1000);
    });

    it("应合并依赖配置", () => {
      const mockChecker = () => true;
      providePageTemplateConfig({
        dependencies: {
          permissionChecker: mockChecker,
        },
      });

      const config = usePageTemplateConfig();
      expect(config.dependencies.permissionChecker).toBe(mockChecker);
    });

    it("应合并 UI 配置", () => {
      providePageTemplateConfig({
        ui: {
          formItemSize: "small",
        },
      });

      const config = usePageTemplateConfig();
      expect(config.ui.formItemSize).toBe("small");
    });

    it("应支持函数类型的 formItemSize", () => {
      const sizeGetter = () => "large" as const;
      providePageTemplateConfig({
        ui: {
          formItemSize: sizeGetter,
        },
      });

      const config = usePageTemplateConfig();
      expect(typeof config.ui.formItemSize).toBe("function");
      expect((config.ui.formItemSize as () => string)()).toBe("large");
    });

    it("多次调用应累积合并", () => {
      providePageTemplateConfig({
        dict: { preload: false },
      });
      providePageTemplateConfig({
        ui: { formItemSize: "small" },
      });

      const config = usePageTemplateConfig();
      expect(config.dict.preload).toBe(false);
      expect(config.ui.formItemSize).toBe("small");
    });
  });

  describe("resetPageTemplateConfig", () => {
    it("应重置为默认配置", () => {
      providePageTemplateConfig({
        dict: { preload: false },
        ui: { formItemSize: "large" },
      });

      resetPageTemplateConfig();

      const config = usePageTemplateConfig();
      expect(config.dict.preload).toBe(true);
      expect(config.ui.formItemSize).toBe("default");
    });

    it("重置后应用新配置", () => {
      providePageTemplateConfig({
        dict: { preload: false },
      });

      resetPageTemplateConfig({
        ui: { formItemSize: "small" },
      });

      const config = usePageTemplateConfig();
      expect(config.dict.preload).toBe(true); // 已重置
      expect(config.ui.formItemSize).toBe("small"); // 新配置
    });
  });
});
