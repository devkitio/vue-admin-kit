import { useUserStore } from "@/shared/hooks/useUserConfig";
import { usePageTemplateConfig } from "@/PageTemplate/config";

/**
 * 字符权限校验
 * @param {Array} value 校验值
 * @returns {Boolean}
 */
export const checkPermi = (value: any) => {
  const customChecker = usePageTemplateConfig().dependencies.permissionChecker;
  if (customChecker) {
    return !!customChecker(value);
  }
  if (value && value instanceof Array && value.length > 0) {
    const permissions = useUserStore().permissions.value;
    const permissionDatas = value;
    const all_permission = "*:*:*";

    const hasPermission = permissions.some((permission) => {
      return (
        all_permission === permission || permissionDatas.includes(permission)
      );
    });

    if (!hasPermission) {
      return false;
    }
    return true;
  } else {
    console.error(
      `need roles! Like checkPermi="['system:user:add','system:user:edit']"`
    );
    return false;
  }
};

/**
 * 角色权限校验
 * @param {Array} value 校验值
 * @returns {Boolean}
 */
export const checkRole = (value: any): boolean => {
  if (value && value instanceof Array && value.length > 0) {
    const roles = useUserStore().roles.value;
    const permissionRoles = value;
    const super_admin = "admin";

    const hasRole = roles.some((role) => {
      return super_admin === role || permissionRoles.includes(role);
    });

    if (!hasRole) {
      return false;
    }
    return true;
  } else {
    console.error(`need roles! Like checkRole="['admin','editor']"`);
    return false;
  }
};

// pageTemplate组件权限校验 *:*:* 表示不进行权限控制，所有用户都显示该按钮
export const checkPagePermi = (value: any): boolean => {
  if (value && value instanceof Array && value.length > 0) {
    if (value[0] == "*:*:*") {
      return true;
    } else {
      return checkPermi(value);
    }
  }
  return false;
};
