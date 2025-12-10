/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/useUserConfig.ts
 * @Description: 简化版的用户配置 Hook - 用于替代原项目的 useUserStore
 */
import { ref } from "vue";

/**
 * 用户配置 Hook
 *
 * @description 提供用户权限和角色的管理，用于权限校验。
 * 默认配置为超级管理员权限，实际使用时应通过 setPermissions 和 setRoles 设置真实数据
 *
 * @returns 返回用户权限状态和设置方法
 *
 * @example
 * ```ts
 * const userConfig = useUserConfig();
 *
 * // 设置用户权限（通常在登录后调用）
 * userConfig.setPermissions(['system:user:list', 'system:user:add']);
 *
 * // 设置用户角色
 * userConfig.setRoles(['admin', 'editor']);
 *
 * // 获取当前权限
 * const perms = userConfig.permissions.value;
 * ```
 */
export function useUserConfig() {
  /**
   * 用户权限列表
   * @description 默认为超级管理员权限 ['*:*:*']
   */
  const permissions = ref<string[]>(["*:*:*"]);

  /**
   * 用户角色列表
   * @description 默认为管理员角色 ['admin']
   */
  const roles = ref<string[]>(["admin"]);

  /**
   * 设置用户权限
   * @param perms - 权限字符串数组
   */
  const setPermissions = (perms: string[]) => {
    permissions.value = perms;
  };

  /**
   * 设置用户角色
   * @param roleList - 角色字符串数组
   */
  const setRoles = (roleList: string[]) => {
    roles.value = roleList;
  };

  return {
    /** 用户权限列表（响应式） */
    permissions,
    /** 用户角色列表（响应式） */
    roles,
    /** 设置权限 */
    setPermissions,
    /** 设置角色 */
    setRoles,
  };
}

/**
 * 用户 Store Hook（别名）
 *
 * @description useUserConfig 的别名，用于兼容原项目的 useUserStore 接口
 */
export const useUserStore = useUserConfig;
