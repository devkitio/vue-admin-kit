import { describe, it, expect, vi, beforeEach } from "vitest";
import { checkPermi, checkRole, checkPagePermi } from "@/shared/utils/permission";
import { ref } from "vue";

// 使用 vi.hoisted 确保变量在 mock 之前初始化
const { mockPermissions, mockRoles, mockCustomChecker, mockUsePageTemplateConfig } = vi.hoisted(() => ({
  mockPermissions: { value: [] as string[] },
  mockRoles: { value: [] as string[] },
  mockCustomChecker: vi.fn(),
  mockUsePageTemplateConfig: vi.fn(),
}));

vi.mock("@/shared/hooks/useUserConfig", () => ({
  useUserStore: () => ({
    permissions: mockPermissions,
    roles: mockRoles,
  }),
}));

vi.mock("@/components/PageTemplate/config", () => ({
  usePageTemplateConfig: mockUsePageTemplateConfig,
}));

describe("permission utils", () => {
  beforeEach(() => {
    mockPermissions.value = [];
    mockRoles.value = [];
    mockCustomChecker.mockReset();
    // 默认不配置自定义检查器，以便测试内置逻辑
    mockUsePageTemplateConfig.mockReturnValue({ dependencies: {} });
  });

  describe("checkPermi", () => {
    it("当拥有指定权限时应返回 true", () => {
      mockPermissions.value = ["system:user:add"];
      const result = checkPermi(["system:user:add"]);
      expect(result).toBe(true);
    });

    it("当没有指定权限时应返回 false", () => {
      mockPermissions.value = ["system:user:list"];
      expect(checkPermi(["system:user:add"])).toBe(false);
    });

    it("超级管理员 (*:*:*) 应拥有所有权限", () => {
      mockPermissions.value = ["*:*:*"];
      expect(checkPermi(["system:user:delete"])).toBe(true);
    });

    it("应支持自定义权限检查器", () => {
      // 模拟配置了自定义检查器
      mockUsePageTemplateConfig.mockReturnValue({ 
        dependencies: { permissionChecker: mockCustomChecker } 
      });
      mockCustomChecker.mockReturnValue(true);
      
      expect(checkPermi(["custom:perm"])).toBe(true);
      expect(mockCustomChecker).toHaveBeenCalledWith(["custom:perm"]);
    });

    it("参数无效时应返回 false", () => {
      expect(checkPermi([])).toBe(false);
      expect(checkPermi(null)).toBe(false);
    });
  });
  
  // ... checkRole and checkPagePermi tests remain same logic, just using the hoisted vars
  describe("checkRole", () => {
    it("当拥有指定角色时应返回 true", () => {
      mockRoles.value = ["editor"];
      expect(checkRole(["editor"])).toBe(true);
    });

    it("超级管理员 (admin) 应拥有所有角色权限", () => {
      mockRoles.value = ["admin"];
      expect(checkRole(["tester"])).toBe(true);
    });

    it("无角色时应返回 false", () => {
      mockRoles.value = ["guest"];
      expect(checkRole(["admin"])).toBe(false);
    });
  });

  describe("checkPagePermi", () => {
    it("当权限标识为 *:*:* 时应总是返回 true (忽略用户权限)", () => {
      mockPermissions.value = [];
      expect(checkPagePermi(["*:*:*"])).toBe(true);
    });

    it("其他情况应调用 checkPermi", () => {
      mockPermissions.value = ["user:edit"];
      expect(checkPagePermi(["user:edit"])).toBe(true);
      expect(checkPagePermi(["user:delete"])).toBe(false);
    });
  });
});
