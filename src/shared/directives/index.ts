/**
 * @file index.ts
 * @description 指令模块统一导出
 * @module shared/directives
 */

export {
  // 指令
  vHasPermi,
  vHasRole,
  // 配置函数
  configurePermissionDirective,
  registerPermissionDirectives,
  // 检查函数
  hasPermission,
  hasRole,
} from "./permission";

export type {
  PermissionGetter,
  RoleGetter,
  PermissionDirectiveConfig,
} from "./permission";
