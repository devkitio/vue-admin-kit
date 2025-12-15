/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/Table/hooks/usePermissionCheck.ts
 * @Description: 权限检查 Hook
 */
import { usePageTemplateConfig } from "@/components/PageTemplate/config";

/**
 * 权限检查 Hook
 *
 * @description 提供按钮级权限校验功能，用于控制操作按钮的显示。
 * 支持通过 setupPageTemplate 注入自定义权限检查器
 *
 * @returns 返回 checkPermission 权限检查函数
 *
 * @example
 * ```ts
 * const { checkPermission } = usePermissionCheck();
 *
 * // 检查是否有编辑权限
 * if (checkPermission(['system:user:edit'])) {
 *   // 显示编辑按钮
 * }
 *
 * // 在操作列配置中使用
 * const operateColumns = [
 *   {
 *     title: '编辑',
 *     hasPermi: ['system:user:edit'],
 *     onClick: (row) => handleEdit(row)
 *   }
 * ];
 * ```
 */
export function usePermissionCheck() {
  const config = usePageTemplateConfig();

  /**
   * 权限检查方法
   *
   * @description 检查当前用户是否拥有指定权限。
   * 特殊规则：
   * - 空数组或未传入：返回 true（不需要权限）
   * - ['*:*:*']：返回 true（超级管理员权限标识）
   * - 其他：调用注入的权限检查器进行校验
   *
   * @param perms - 权限字符数组，如 ['system:user:add', 'system:user:edit']
   * @returns 有权限返回 true，无权限返回 false
   */
  const checkPermission = (perms?: string[]) => {
    // 未配置权限要求，默认允许
    if (!perms?.length) return true;
    // 超级管理员权限标识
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
