/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/usePage/api.ts
 * @Description: API 配置定义工具函数
 */
import type { PermissionConfig } from "@/PageTemplate/types/index";

/**
 * 定义 API 配置
 *
 * @description 创建 API 配置对象，支持开发环境下的校验。
 * list 接口是必填的，其他接口可选
 *
 * @param config - API 配置对象
 * @returns 原样返回配置对象
 *
 * @example
 * ```ts
 * const api = defineApiConfig({
 *   list: (params) => request.get('/api/users', { params }),
 *   add: (data) => request.post('/api/users', data),
 *   update: (data) => request.put('/api/users', data),
 *   delete: (ids) => request.delete('/api/users/' + ids),
 *   detail: (id) => request.get('/api/users/' + id)
 * });
 * ```
 */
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

/**
 * 定义权限配置
 *
 * @description 创建权限配置对象，支持开发环境下的格式校验。
 * 权限码建议使用 "模块:资源:操作" 格式
 *
 * @param config - 权限配置对象
 * @returns 原样返回配置对象
 *
 * @example
 * ```ts
 * const permissions = definePermissions({
 *   add: ['system:user:add'],
 *   edit: ['system:user:edit'],
 *   delete: ['system:user:remove'],
 *   detail: ['system:user:query'],
 *   batchDelete: ['system:user:remove'],
 *   export: ['system:user:export']
 * });
 * ```
 */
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
