import { usePageTemplateConfig } from '@/PageTemplate/config';

export function usePermissionCheck() {
  const { dependencies } = usePageTemplateConfig();

  const checkPermission = (perms?: string[]) => {
    if (dependencies.permissionChecker) {
      return dependencies.permissionChecker(perms);
    }
    if (!perms?.length) return true;
    return true;
  };

  return {
    checkPermission,
  };
}
