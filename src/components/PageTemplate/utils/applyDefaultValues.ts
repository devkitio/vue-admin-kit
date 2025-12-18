/**
 * @file 表单默认值应用工具
 * @description 为表单数据应用配置中定义的默认值
 * @module PageTemplate/utils/applyDefaultValues
 */

/**
 * 读取嵌套路径值，如 'a.b.c'
 * @param obj 目标对象
 * @param path 属性路径
 */
function getByPath(obj: any, path: string) {
  if (!obj) return undefined;
  const keys = path.split(".");
  let cur = obj;
  for (const k of keys) {
    if (cur == null) return undefined;
    cur = cur[k];
  }
  return cur;
}

/**
 * 设置嵌套路径值，如 'a.b.c'，必要时创建中间对象
 * @param obj 目标对象
 * @param path 属性路径
 * @param value 要设置的值
 */
function setByPath(obj: any, path: string, value: any) {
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
}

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
  // 无目标或无配置则跳过
  if (!target || !config?.length) return;

  // 遍历配置项
  config.forEach((item: any) => {
    // 获取属性路径
    const propPath = item?.prop as string | undefined;
    if (!propPath) return;

    // 检查是否有默认值配置
    const hasDefault = item?.defaultValue !== undefined;
    // 获取当前值
    const currentVal = getByPath(target, propPath);
    // 判断是否需要设置（空字符串、null、undefined）
    const needSet = currentVal === "" || currentVal == null;

    if (hasDefault && needSet) {
      // 解析默认值（支持函数形式）
      const defVal =
        typeof item.defaultValue === "function"
          ? item.defaultValue(ctx)
          : item.defaultValue;
      // 设置默认值
      setByPath(target, propPath, defVal);
    }
  });
}
