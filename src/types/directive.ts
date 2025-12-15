/**
 * @file 指令相关类型定义
 * @description 定义权限指令等使用的类型
 * @module types/directive
 */

// ============================================================
// 权限指令类型
// ============================================================

/**
 * 权限数据获取函数类型
 * @description 获取当前用户权限列表的函数签名
 */
export type PermissionGetter = () => string[];

/**
 * 角色数据获取函数类型
 * @description 获取当前用户角色列表的函数签名
 */
export type RoleGetter = () => string[];

/**
 * 权限指令配置
 * @description 权限指令初始化时的配置选项
 */
export interface PermissionDirectiveConfig {
  getPermissions: PermissionGetter; // 获取当前用户权限列表的函数
  getRoles: RoleGetter; // 获取当前用户角色列表的函数
  superPermission?: string; // 超级管理员权限标识
  superRoles?: string[]; // 超级管理员角色标识数组
}
