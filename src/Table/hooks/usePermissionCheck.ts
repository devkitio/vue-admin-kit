import { usePageTemplateConfig } from "@/PageTemplate/config";

export function usePermissionCheck() {
  const config = usePageTemplateConfig();

  /**
   * 权限检查方法
   * @param perms 权限字符数组
   * @returns boolean
   */
  const checkPermission = (perms?: string[]) => {
    if (!perms?.length) return true;
    if (perms.length === 1 && perms[0] === "*:*:*") return true;

    // 使用配置中的权限检查函数
    if (config.dependencies?.permissionChecker) {
      return config.dependencies.permissionChecker(perms);
    }

    // 默认返回 true（无权限控制）
    return true;
  };

  return {
    checkPermission,
  };
}
