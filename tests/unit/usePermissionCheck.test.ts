import { describe, it, expect, beforeEach, vi } from "vitest";
import { usePermissionCheck } from "@/components/Table/hooks/usePermissionCheck";
import {
  providePageTemplateConfig,
  resetPageTemplateConfig,
} from "@/components/PageTemplate/config";

describe("usePermissionCheck", () => {
  beforeEach(() => {
    resetPageTemplateConfig();
  });

  describe("无权限检查器时", () => {
    it("空权限数组应返回 true", () => {
      const { checkPermission } = usePermissionCheck();

      expect(checkPermission([])).toBe(true);
      expect(checkPermission(undefined)).toBe(true);
    });

    it("超级管理员权限应返回 true", () => {
      const { checkPermission } = usePermissionCheck();

      expect(checkPermission(["*:*:*"])).toBe(true);
    });

    it("任意权限应返回 true（默认无权限控制）", () => {
      const { checkPermission } = usePermissionCheck();

      expect(checkPermission(["system:user:add"])).toBe(true);
      expect(checkPermission(["system:user:edit", "system:user:delete"])).toBe(
        true
      );
    });
  });

  describe("有权限检查器时", () => {
    it("应调用自定义权限检查器", () => {
      const mockChecker = vi.fn().mockReturnValue(true);
      providePageTemplateConfig({
        dependencies: {
          permissionChecker: mockChecker,
        },
      });

      const { checkPermission } = usePermissionCheck();
      const result = checkPermission(["system:user:add"]);

      expect(mockChecker).toHaveBeenCalledWith(["system:user:add"]);
      expect(result).toBe(true);
    });

    it("权限检查器返回 false 时应返回 false", () => {
      const mockChecker = vi.fn().mockReturnValue(false);
      providePageTemplateConfig({
        dependencies: {
          permissionChecker: mockChecker,
        },
      });

      const { checkPermission } = usePermissionCheck();

      expect(checkPermission(["system:user:delete"])).toBe(false);
    });

    it("超级管理员权限应跳过检查器", () => {
      const mockChecker = vi.fn().mockReturnValue(false);
      providePageTemplateConfig({
        dependencies: {
          permissionChecker: mockChecker,
        },
      });

      const { checkPermission } = usePermissionCheck();

      expect(checkPermission(["*:*:*"])).toBe(true);
      expect(mockChecker).not.toHaveBeenCalled();
    });

    it("空权限应跳过检查器", () => {
      const mockChecker = vi.fn();
      providePageTemplateConfig({
        dependencies: {
          permissionChecker: mockChecker,
        },
      });

      const { checkPermission } = usePermissionCheck();

      checkPermission([]);
      checkPermission(undefined);

      expect(mockChecker).not.toHaveBeenCalled();
    });
  });
});
