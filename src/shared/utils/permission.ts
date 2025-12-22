/**
 * @file 权限校验工具函数
 * @description 提供字符权限和角色权限的校验功能
 * @module shared/utils/permission
 */
import { useUserStore } from "@/shared/hooks/useUserConfig";
import { usePageTemplateConfig } from "@/components/PageTemplate/config";

/**
 * 字符权限校验
 *
 * @description 检查当前用户是否拥有指定的操作权限。
 * 优先使用通过 setupPageTemplate 注入的自定义权限检查器，
 * 否则使用内置的权限匹配逻辑
 *
 * @param value - 权限字符串数组，如 ['system:user:add', 'system:user:edit']
 * @returns 有权限返回 true，无权限返回 false
 *
 * @example
 * ```ts
 * // 检查是否有用户添加权限
 * if (checkPermi(['system:user:add'])) {
 *   // 显示添加按钮
 * }
 *
 * // 在 v-if 中使用
 * <el-button v-if="checkPermi(['system:user:edit'])">编辑</el-button>
 * ```
 */
export const checkPermi = (value: any) => {
  // 优先使用自定义权限检查器（通过 setupPageTemplate 注入）
  const customChecker = usePageTemplateConfig().dependencies.permissionChecker;
  if (customChecker) {
    return !!customChecker(value);
  }

  // 内置权限检查逻辑
  if (value && value instanceof Array && value.length > 0) {
    // 获取当前用户权限列表
    const permissions = useUserStore().permissions.value;
    const permissionDatas = value;
    // 超级管理员权限标识（拥有所有权限）
    const all_permission = "*:*:*";

    // 检查是否有匹配的权限
    const hasPermission = permissions.some((permission) => {
      // 超级管理员或权限列表包含目标权限
      return (
        all_permission === permission || permissionDatas.includes(permission)
      );
    });

    if (!hasPermission) {
      return false;
    }
    return true;
  } else {
    // 参数格式错误提示
    console.error(
      `need roles! Like checkPermi="['system:user:add','system:user:edit']"`
    );
    return false;
  }
};

/**
 * 角色权限校验
 *
 * @description 检查当前用户是否拥有指定的角色
 *
 * @param value - 角色字符串数组，如 ['admin', 'editor']
 * @returns 有角色返回 true，无角色返回 false
 *
 * @example
 * ```ts
 * // 检查是否为管理员
 * if (checkRole(['admin'])) {
 *   // 显示管理员专属功能
 * }
 *
 * // 在 v-if 中使用
 * <el-button v-if="checkRole(['admin', 'editor'])">高级操作</el-button>
 * ```
 */
export const checkRole = (value: any): boolean => {
  if (value && value instanceof Array && value.length > 0) {
    // 获取当前用户角色列表
    const roles = useUserStore().roles.value;
    const permissionRoles = value;
    // 超级管理员角色标识
    const super_admin = "admin";

    // 检查是否有匹配的角色
    const hasRole = roles.some((role) => {
      // 超级管理员或角色列表包含目标角色
      return super_admin === role || permissionRoles.includes(role);
    });

    if (!hasRole) {
      return false;
    }
    return true;
  } else {
    // 参数格式错误提示
    console.error(`need roles! Like checkRole="['admin','editor']"`);
    return false;
  }
};

/**
 * PageTemplate 组件权限校验
 *
 * @description 专用于 PageTemplate 组件的权限校验函数。
 * 特殊规则：当权限值为 ['*:*:*'] 时，表示不进行权限控制，所有用户都显示该按钮
 *
 * @param value - 权限字符串数组
 * @returns 有权限返回 true，无权限返回 false
 *
 * @example
 * ```ts
 * // 不进行权限控制，所有用户可见
 * checkPagePermi(['*:*:*']); // true
 *
 * // 需要特定权限
 * checkPagePermi(['system:user:add']); // 根据用户权限返回
 * ```
 */
export const checkPagePermi = (value: any): boolean => {
  if (value && value instanceof Array && value.length > 0) {
    // 特殊标识：*:*:* 表示不进行权限控制，所有用户可见
    if (value[0] == "*:*:*") {
      return true;
    } else {
      // 其他情况走标准权限检查
      return checkPermi(value);
    }
  }
  // 无权限配置返回 false
  return false;
};
