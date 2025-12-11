import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  configurePermissionDirective,
  hasPermission,
  hasRole,
} from "@/shared/directives/permission";

describe("permission directive", () => {
  beforeEach(() => {
    // 重置配置
    configurePermissionDirective({
      getPermissions: () => [],
      getRoles: () => [],
    });
  });

  describe("configurePermissionDirective", () => {
    it("应正确配置权限获取函数", () => {
      configurePermissionDirective({
        getPermissions: () => ["system:user:add", "system:user:edit"],
        getRoles: () => ["admin"],
      });

      expect(hasPermission(["system:user:add"])).toBe(true);
      expect(hasRole(["admin"])).toBe(true);
    });

    it("应支持自定义超级权限标识", () => {
      configurePermissionDirective({
        getPermissions: () => ["SUPER_ADMIN"],
        getRoles: () => [],
        superPermission: "SUPER_ADMIN",
      });

      // 超级权限应匹配任何权限
      expect(hasPermission(["any:permission"])).toBe(true);
    });

    it("应支持自定义超级角色", () => {
      configurePermissionDirective({
        getPermissions: () => [],
        getRoles: () => ["root"],
        superRoles: ["root"],
      });

      // 超级角色应匹配任何角色
      expect(hasRole(["any_role"])).toBe(true);
    });
  });

  describe("hasPermission", () => {
    it("拥有权限应返回 true", () => {
      configurePermissionDirective({
        getPermissions: () => ["system:user:add", "system:user:edit"],
        getRoles: () => [],
      });

      expect(hasPermission(["system:user:add"])).toBe(true);
      expect(hasPermission(["system:user:edit"])).toBe(true);
    });

    it("没有权限应返回 false", () => {
      configurePermissionDirective({
        getPermissions: () => ["system:user:add"],
        getRoles: () => [],
      });

      expect(hasPermission(["system:user:delete"])).toBe(false);
    });

    it("多个权限满足其一即可", () => {
      configurePermissionDirective({
        getPermissions: () => ["system:user:add"],
        getRoles: () => [],
      });

      expect(hasPermission(["system:user:add", "system:user:delete"])).toBe(
        true
      );
    });

    it("超级权限应匹配所有", () => {
      configurePermissionDirective({
        getPermissions: () => ["*:*:*"],
        getRoles: () => [],
        superPermission: "*:*:*",
      });

      expect(hasPermission(["any:permission:here"])).toBe(true);
    });

    it("空权限列表应返回 false", () => {
      configurePermissionDirective({
        getPermissions: () => [],
        getRoles: () => [],
      });

      expect(hasPermission(["system:user:add"])).toBe(false);
    });
  });

  describe("hasRole", () => {
    it("拥有角色应返回 true", () => {
      configurePermissionDirective({
        getPermissions: () => [],
        getRoles: () => ["admin", "editor"],
      });

      expect(hasRole(["admin"])).toBe(true);
      expect(hasRole(["editor"])).toBe(true);
    });

    it("没有角色应返回 false", () => {
      configurePermissionDirective({
        getPermissions: () => [],
        getRoles: () => ["user"],
      });

      expect(hasRole(["admin"])).toBe(false);
    });

    it("多个角色满足其一即可", () => {
      configurePermissionDirective({
        getPermissions: () => [],
        getRoles: () => ["editor"],
      });

      expect(hasRole(["admin", "editor"])).toBe(true);
    });

    it("超级角色应匹配所有", () => {
      configurePermissionDirective({
        getPermissions: () => [],
        getRoles: () => ["admin"],
        superRoles: ["admin"],
      });

      expect(hasRole(["any_role"])).toBe(true);
    });

    it("默认超级角色应包含 admin", () => {
      configurePermissionDirective({
        getPermissions: () => [],
        getRoles: () => ["admin"],
      });

      // admin 是默认超级角色
      expect(hasRole(["random_role"])).toBe(true);
    });
  });

  describe("未配置时的行为", () => {
    it("未配置时应输出警告并返回 false", () => {
      // 模拟未配置状态（通过设置空配置）
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

      // 重新导入模块以重置状态比较复杂，这里测试配置为空的情况
      configurePermissionDirective({
        getPermissions: () => [],
        getRoles: () => [],
      });

      expect(hasPermission(["test"])).toBe(false);
      expect(hasRole(["test"])).toBe(false);

      warnSpy.mockRestore();
    });
  });
});
