/**
 * @file permission.ts
 * @description 权限指令（v-hasPermi、v-hasRole）
 * @module shared/directives/permission
 */

import type { Directive, DirectiveBinding, App } from "vue";
import type { PermissionDirectiveConfig } from "@/types";

// 模块级配置存储
let _config: PermissionDirectiveConfig | null = null;

/**
 * 配置权限指令
 */
export function configurePermissionDirective(
  config: PermissionDirectiveConfig
): void {
  _config = {
    superPermission: "*:*:*",
    superRoles: ["superadmin", "admin"],
    ...config,
  };
}

function getConfig(): PermissionDirectiveConfig {
  if (!_config) {
    console.warn(
      "[vue-admin-kit] 权限指令未配置，请先调用 configurePermissionDirective()"
    );
    return {
      getPermissions: () => [],
      getRoles: () => [],
      superPermission: "*:*:*",
      superRoles: ["superadmin", "admin"],
    };
  }
  return _config;
}

/**
 * 检查是否拥有指定权限
 */
export function hasPermission(requiredPermissions: string[]): boolean {
  const config = getConfig();
  // 获取当前用户权限列表
  const permissions = config.getPermissions();

  // 检查是否有匹配的权限
  return permissions.some((permi) => {
    // 超级权限或包含目标权限
    return (
      permi === config.superPermission || requiredPermissions.includes(permi)
    );
  });
}

/**
 * 检查是否拥有指定角色
 */
export function hasRole(requiredRoles: string[]): boolean {
  const config = getConfig();
  // 获取当前用户角色列表
  const roles = config.getRoles();
  // 获取超级角色列表
  const superRoles = config.superRoles || [];

  // 检查是否有匹配的角色
  return roles.some((role) => {
    // 超级角色或包含目标角色
    return superRoles.includes(role) || requiredRoles.includes(role);
  });
}

export const vHasPermi: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding<string[]>) {
    const { value } = binding;

    // 校验参数格式
    if (!value || !Array.isArray(value) || value.length === 0) {
      throw new Error(
        "[v-hasPermi] 需要传入权限数组，如 v-hasPermi=\"['system:user:add']\""
      );
    }

    // 无权限则移除元素
    if (!hasPermission(value)) {
      el.parentNode?.removeChild(el);
    }
  },
};

export const vHasRole: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding<string[]>) {
    const { value } = binding;

    // 校验参数格式
    if (!value || !Array.isArray(value) || value.length === 0) {
      throw new Error(
        "[v-hasRole] 需要传入角色数组，如 v-hasRole=\"['admin']\""
      );
    }

    // 无角色则移除元素
    if (!hasRole(value)) {
      el.parentNode?.removeChild(el);
    }
  },
};

export function registerPermissionDirectives(app: App): void {
  app.directive("hasPermi", vHasPermi);
  app.directive("hasRole", vHasRole);
}

export default {
  vHasPermi,
  vHasRole,
  configurePermissionDirective,
  registerPermissionDirectives,
  hasPermission,
  hasRole,
};
