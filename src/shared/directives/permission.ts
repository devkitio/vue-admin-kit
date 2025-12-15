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
  const permissions = config.getPermissions();

  return permissions.some((permi) => {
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
  const roles = config.getRoles();
  const superRoles = config.superRoles || [];

  return roles.some((role) => {
    return superRoles.includes(role) || requiredRoles.includes(role);
  });
}

export const vHasPermi: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding<string[]>) {
    const { value } = binding;

    if (!value || !Array.isArray(value) || value.length === 0) {
      throw new Error(
        "[v-hasPermi] 需要传入权限数组，如 v-hasPermi=\"['system:user:add']\""
      );
    }

    if (!hasPermission(value)) {
      el.parentNode?.removeChild(el);
    }
  },
};

export const vHasRole: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding<string[]>) {
    const { value } = binding;

    if (!value || !Array.isArray(value) || value.length === 0) {
      throw new Error(
        "[v-hasRole] 需要传入角色数组，如 v-hasRole=\"['admin']\""
      );
    }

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
