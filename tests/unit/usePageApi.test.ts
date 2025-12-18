import { describe, it, expect, vi, beforeEach } from "vitest";
import { defineApiConfig, definePermissions } from "@/shared/hooks/usePage/api";

describe("usePage/api", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });

  describe("defineApiConfig", () => {
    it("应原样返回配置对象", () => {
      const config = {
        list: vi.fn(),
        add: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
        detail: vi.fn(),
      };

      const result = defineApiConfig(config);

      expect(result).toBe(config);
    });

    it("应支持只有 list 接口", () => {
      const config = {
        list: vi.fn(),
      };

      const result = defineApiConfig(config);

      expect(result.list).toBeDefined();
    });

    it("应支持自定义接口", () => {
      const config = {
        list: vi.fn(),
        export: vi.fn(),
        import: vi.fn(),
      };

      const result = defineApiConfig(config);

      expect(result.export).toBeDefined();
      expect(result.import).toBeDefined();
    });
  });

  describe("definePermissions", () => {
    it("应原样返回配置对象", () => {
      const config = {
        add: ["system:user:add"],
        edit: ["system:user:edit"],
        delete: ["system:user:remove"],
      };

      const result = definePermissions(config);

      expect(result).toEqual(config);
    });

    it("应支持空权限配置", () => {
      const config = {};

      const result = definePermissions(config);

      expect(result).toEqual({});
    });

    it("应支持多个权限码", () => {
      const config = {
        add: ["system:user:add", "system:user:create"],
      };

      const result = definePermissions(config);

      expect(result.add).toHaveLength(2);
    });

    it("应支持通配符权限", () => {
      const config = {
        all: ["*:*:*"],
        moduleAll: ["system:*:*"],
      };

      const result = definePermissions(config);

      expect(result.all).toEqual(["*:*:*"]);
      expect(result.moduleAll).toEqual(["system:*:*"]);
    });

    it("应支持常见权限操作", () => {
      const config = {
        add: ["system:user:add"],
        edit: ["system:user:edit"],
        delete: ["system:user:remove"],
        detail: ["system:user:query"],
        batchDelete: ["system:user:remove"],
        export: ["system:user:export"],
        import: ["system:user:import"],
      };

      const result = definePermissions(config);

      expect(Object.keys(result)).toHaveLength(7);
    });
  });
});
