/**
 * @file permission.ts
 * @description 权限指令（v-hasPermi、v-hasRole）
 * @module shared/directives/permission
 */

import type { Directive, DirectiveBinding, App } from "vue";

/**
 * 权限数据获取函数类型
 */
export type PermissionGetter = () => string[];

/**
 * 角色数据获取函数类型
 */
export type RoleGetter = () => string[];

/**
 * 权限指令配置
 */
export interface PermissionDirectiveConfig {
  /**
   * 获取当前用户权限列表的函数
   * @returns 权限标识数组，如 ['system:user:add', 'system:user:edit']
   */
  getPermissions: PermissionGetter;

  /**
   * 获取当前用户角色列表的函数
   * @returns 角色标识数组，如 ['admin', 'editor']
   */
  getRoles: RoleGetter;

  /**
   * 超级管理员权限标识（拥有所有权限）
   * @default '*:*:*'
   */
  superPermission?: string;

  /**
   * 超级管理员角色标识数组
   * @default ['superadmin', 'admin']
   */
  superRoles?: string[];
}

// 模块级配置存储
let _config: PermissionDirectiveConfig | null = null;

/**
 * 配置权限指令
 *
 * @description 在应用初始化时调用，配置权限数据来源
 *
 * @param config - 权限指令配置
 *
 * @example
 * ```ts
 * // main.ts
 * import { configurePermissionDirective } from 'vue-admin-kit'
 * import { useUserStore } from '@/store/modules/user'
 *
 * configurePermissionDirective({
 *   getPermissions: () => useUserStore().permissions,
 *   getRoles: () => useUserStore().roles,
 *   superPermission: '*:*:*',
 *   superRoles: ['superadmin']
 * })
 * ```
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

/**
 * 获取当前配置
 * @internal
 */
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
 *
 * @param requiredPermissions - 需要的权限列表（满足其一即可）
 * @returns 是否拥有权限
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
 *
 * @param requiredRoles - 需要的角色列表（满足其一即可）
 * @returns 是否拥有角色
 */
export function hasRole(requiredRoles: string[]): boolean {
  const config = getConfig();
  const roles = config.getRoles();
  const superRoles = config.superRoles || [];

  return roles.some((role) => {
    return superRoles.includes(role) || requiredRoles.includes(role);
  });
}

/**
 * 权限指令 v-hasPermi
 *
 * @description 根据权限控制元素显示，无权限时移除元素
 *
 * @example
 * ```vue
 * <!-- 单个权限 -->
 * <el-button v-hasPermi="['system:user:add']">新增</el-button>
 *
 * <!-- 多个权限（满足其一即可） -->
 * <el-button v-hasPermi="['system:user:edit', 'system:user:update']">编辑</el-button>
 * ```
 */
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

/**
 * 角色指令 v-hasRole
 *
 * @description 根据角色控制元素显示，无角色时移除元素
 *
 * @example
 * ```vue
 * <!-- 单个角色 -->
 * <el-button v-hasRole="['admin']">管理员操作</el-button>
 *
 * <!-- 多个角色（满足其一即可） -->
 * <el-button v-hasRole="['admin', 'editor']">编辑内容</el-button>
 * ```
 */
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

/**
 * 注册权限指令到 Vue 应用
 *
 * @param app - Vue 应用实例
 *
 * @example
 * ```ts
 * // main.ts
 * import { createApp } from 'vue'
 * import { registerPermissionDirectives, configurePermissionDirective } from 'vue-admin-kit'
 *
 * const app = createApp(App)
 *
 * // 先配置
 * configurePermissionDirective({
 *   getPermissions: () => useUserStore().permissions,
 *   getRoles: () => useUserStore().roles
 * })
 *
 * // 再注册
 * registerPermissionDirectives(app)
 * ```
 */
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
