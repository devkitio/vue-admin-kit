import type { PermissionConfig } from "@/PageTemplate/types/index";

export function defineApiConfig<
  T extends {
    list: (...args: any[]) => Promise<any>;
    add?: (...args: any[]) => Promise<any>;
    update?: (...args: any[]) => Promise<any>;
    delete?: (...args: any[]) => Promise<any>;
    detail?: (...args: any[]) => Promise<any>;
    get?: (...args: any[]) => Promise<any>;
    [key: string]: ((...args: any[]) => Promise<any>) | undefined;
  }
>(config: T) {
  if (process.env.NODE_ENV === "development") {
    if (!config.list) {
      console.error("API配置错误：list 接口是必填的");
    }
    if (typeof config.list !== "function") {
      console.error("API配置错误：list 必须是一个函数");
    }
  }
  return config;
}

export function definePermissions<T extends PermissionConfig>(
  config: T
): PermissionConfig {
  if (process.env.NODE_ENV === "development") {
    const permissionPattern =
      /^([a-zA-Z0-9_-]+|\*):[a-zA-Z0-9_*-]+:[a-zA-Z0-9_*-]+$/;

    Object.entries(config).forEach(([key, value]) => {
      if (value && !Array.isArray(value)) {
        console.error(`权限配置错误：${key} 的值必须是字符串数组`);
      }
      if (value && Array.isArray(value)) {
        value.forEach((permission, index) => {
          if (typeof permission !== "string") {
            console.error(`权限配置错误：${key}[${index}] 必须是字符串`);
          } else if (!permissionPattern.test(permission)) {
            console.warn(
              `权限码格式建议：${permission} 建议使用 "模块:资源:操作" 格式，如 "system:user:add"`
            );
          }
        });
      }
    });
  }

  return config;
}
