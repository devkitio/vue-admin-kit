import { describe, it, expect } from "vitest";
import { useUserConfig, useUserStore } from "@/shared/hooks/useUserConfig";

describe("useUserConfig", () => {
  describe("初始化", () => {
    it("应使用默认超级管理员权限初始化", () => {
      const { permissions, roles } = useUserConfig();

      expect(permissions.value).toEqual(["*:*:*"]);
      expect(roles.value).toEqual(["admin"]);
    });
  });

  describe("setPermissions", () => {
    it("应设置用户权限", () => {
      const { permissions, setPermissions } = useUserConfig();

      setPermissions(["system:user:list", "system:user:add"]);

      expect(permissions.value).toEqual([
        "system:user:list",
        "system:user:add",
      ]);
    });

    it("应支持设置空权限", () => {
      const { permissions, setPermissions } = useUserConfig();

      setPermissions([]);

      expect(permissions.value).toEqual([]);
    });
  });

  describe("setRoles", () => {
    it("应设置用户角色", () => {
      const { roles, setRoles } = useUserConfig();

      setRoles(["editor", "viewer"]);

      expect(roles.value).toEqual(["editor", "viewer"]);
    });

    it("应支持设置空角色", () => {
      const { roles, setRoles } = useUserConfig();

      setRoles([]);

      expect(roles.value).toEqual([]);
    });
  });

  describe("多实例", () => {
    it("多个实例应相互独立", () => {
      const config1 = useUserConfig();
      const config2 = useUserConfig();

      config1.setPermissions(["perm1"]);
      config2.setPermissions(["perm2"]);

      expect(config1.permissions.value).toEqual(["perm1"]);
      expect(config2.permissions.value).toEqual(["perm2"]);
    });
  });

  describe("useUserStore 别名", () => {
    it("应与 useUserConfig 相同", () => {
      expect(useUserStore).toBe(useUserConfig);
    });
  });
});
