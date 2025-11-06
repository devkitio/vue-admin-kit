/*
 * 简化版的用户配置 Hook
 * 用于替代原项目的 useUserStore
 */
import { ref } from "vue";

export function useUserConfig() {
  // 用户权限列表
  const permissions = ref<string[]>(["*:*:*"]); // 默认超级管理员权限

  // 用户角色列表
  const roles = ref<string[]>(["admin"]); // 默认管理员角色

  // 设置权限
  const setPermissions = (perms: string[]) => {
    permissions.value = perms;
  };

  // 设置角色
  const setRoles = (roleList: string[]) => {
    roles.value = roleList;
  };

  return {
    permissions,
    roles,
    setPermissions,
    setRoles,
  };
}

// 导出兼容原项目的接口
export const useUserStore = useUserConfig;
