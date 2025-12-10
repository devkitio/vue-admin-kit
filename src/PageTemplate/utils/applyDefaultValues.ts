/*
 * @Date: 2025-11-26 13:43:37
 * @LastEditTime: 2025-12-09 17:03:14
 * @FilePath: /PageTemplate/src/PageTemplate/utils/applyDefaultValues.ts
 * @Description: 表单默认值应用工具
 */

/**
 * 应用默认值到目标对象
 *
 * @description 遍历配置数组，为目标对象中值为空的属性设置默认值。
 * 支持以下特性：
 * - 嵌套路径：支持 'a.b.c' 形式的点路径
 * - 动态默认值：defaultValue 可以是函数，接收 ctx 参数
 * - 空值判断：仅当值为空字符串、null 或 undefined 时才设置默认值
 *
 * @param target - 目标对象，将被修改
 * @param config - 配置数组，每项包含 prop（属性路径）和 defaultValue（默认值）
 * @param ctx - 可选的上下文对象，传递给 defaultValue 函数
 *
 * @example
 * ```ts
 * const formData = { name: '', status: null };
 * const config = [
 *   { prop: 'name', defaultValue: '默认名称' },
 *   { prop: 'status', defaultValue: '0' },
 *   { prop: 'createTime', defaultValue: () => new Date().toISOString() }
 * ];
 *
 * applyDefaultValues(formData, config);
 * // formData = { name: '默认名称', status: '0', createTime: '2025-...' }
 *
 * // 支持嵌套路径
 * applyDefaultValues(formData, [
 *   { prop: 'user.profile.avatar', defaultValue: '/default.png' }
 * ]);
 * ```
 */
export function applyDefaultValues(
  target: Record<string, any> | undefined,
  config: Array<{ prop?: string; defaultValue?: any }> | undefined,
  ctx?: any
) {
  if (!target || !config?.length) return;

  // 读取嵌套路径值，如 'a.b.c'
  const getByPath = (obj: any, path: string) => {
    if (!obj) return undefined;
    const keys = path.split(".");
    let cur = obj;
    for (const k of keys) {
      if (cur == null) return undefined;
      cur = cur[k];
    }
    return cur;
  };

  // 设置嵌套路径值，如 'a.b.c'，必要时创建中间对象
  const setByPath = (obj: any, path: string, value: any) => {
    const keys = path.split(".");
    let cur = obj;
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];
      if (cur[key] == null || typeof cur[key] !== "object") {
        cur[key] = {};
      }
      cur = cur[key];
    }
    cur[keys[keys.length - 1]] = value;
  };

  config.forEach((item: any) => {
    const propPath = item?.prop as string | undefined;
    if (!propPath) return;
    const hasDefault = item?.defaultValue !== undefined;
    const currentVal = getByPath(target, propPath);
    const needSet = currentVal === "" || currentVal == null;
    if (hasDefault && needSet) {
      const defVal =
        typeof item.defaultValue === "function"
          ? item.defaultValue(ctx)
          : item.defaultValue;
      setByPath(target, propPath, defVal);
    }
  });
}
