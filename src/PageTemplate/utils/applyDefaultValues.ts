/*
 * @Date: 2025-11-26 13:43:37
 * @LastEditTime: 2025-12-09 17:03:14
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/utils/applyDefaultValues.ts
 * @Description:
 */
/**
 * 应用默认值到目标对象
 * @param target 目标对象
 * @param config 配置数组，包含 prop 和 defaultValue
 * @param ctx 可选的上下文对象，传递给 defaultValue 函数
 * @description 遍历配置数组，对于每个配置项：
 * - 如果 target 对象中对应的 prop 路径值为空字符串或 null/undefined，则设置为 defaultValue。
 * - 如果 defaultValue 是函数，则调用该函数并传递 ctx 作为参数以获取默认值。
 * - 支持嵌套路径，如 'a.b.c'。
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
