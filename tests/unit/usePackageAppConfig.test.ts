import { describe, it, expect, beforeEach } from "vitest";
import {
  usePackageAppConfig,
  resetPackageAppConfig,
} from "@/shared/hooks/usePackageAppConfig";

describe("usePackageAppConfig", () => {
  beforeEach(() => {
    resetPackageAppConfig();
    // 清理 localStorage
    localStorage.clear();
  });

  describe("初始化", () => {
    it("应使用默认值初始化", () => {
      const config = usePackageAppConfig();

      expect(config.size.value).toBe("default");
      expect(config.tableAlign.value).toBe("center");
      expect(config.tableSize.value).toBe("medium");
      expect(config.tableWidth.value).toBe(0);
    });
  });

  describe("单例模式", () => {
    it("多次调用应返回同一实例", () => {
      const config1 = usePackageAppConfig();
      const config2 = usePackageAppConfig();

      config1.size.value = "small";

      expect(config2.size.value).toBe("small");
    });
  });

  describe("size 配置", () => {
    it("应支持设置组件尺寸", () => {
      const config = usePackageAppConfig();

      config.size.value = "large";
      expect(config.size.value).toBe("large");

      config.size.value = "small";
      expect(config.size.value).toBe("small");
    });
  });

  describe("tableAlign 配置", () => {
    it("应支持设置表格对齐方式", () => {
      const config = usePackageAppConfig();

      config.tableAlign.value = "left";
      expect(config.tableAlign.value).toBe("left");

      config.tableAlign.value = "right";
      expect(config.tableAlign.value).toBe("right");
    });
  });

  describe("tableSize 配置", () => {
    it("应支持设置表格大小", () => {
      const config = usePackageAppConfig();

      config.tableSize.value = "small";
      expect(config.tableSize.value).toBe("small");

      config.tableSize.value = "mini";
      expect(config.tableSize.value).toBe("mini");
    });
  });

  describe("tableWidth 配置", () => {
    it("应支持设置表格宽度", () => {
      const config = usePackageAppConfig();

      config.tableWidth.value = 1200;
      expect(config.tableWidth.value).toBe(1200);
    });
  });

  describe("resetPackageAppConfig", () => {
    it("重置后应创建新实例", () => {
      const config1 = usePackageAppConfig();
      config1.size.value = "large";

      resetPackageAppConfig();
      const config2 = usePackageAppConfig();

      // 重置后应恢复默认值
      expect(config2.size.value).toBe("default");
    });
  });
});
