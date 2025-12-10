/*
 * @Date: 2025-11-11 11:25:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/utils/dynamicField.ts
 * @Description: 动态表单/搜索字段工具
 */
import type { BaseConfigItem } from "../types";

/**
 * 规范化路径
 *
 * @description 将数组索引语法转换为点语法，如 'a[0].b' -> 'a.0.b'
 *
 * @param path - 原始路径
 * @returns 规范化后的路径
 */
export const normalizePath = (path: string) =>
  path.replace(/\[(\w+)\]/g, ".$1");

/**
 * 根据路径获取对象属性值
 *
 * @description 支持点路径和数组索引语法
 *
 * @param target - 目标对象
 * @param path - 属性路径，如 'a.b.c' 或 'a[0].b'
 * @returns 属性值，路径不存在时返回 undefined
 *
 * @example
 * ```ts
 * getByPath({ a: { b: 1 } }, 'a.b'); // 1
 * getByPath({ arr: [{ x: 1 }] }, 'arr[0].x'); // 1
 * ```
 */
export const getByPath = (
  target: Record<string, any> | undefined,
  path?: string
) => {
  if (!target || !path) return undefined;
  const keys = normalizePath(path).split(".").filter(Boolean);
  return keys.reduce(
    (prev, key) => (prev == null ? undefined : prev[key]),
    target
  );
};

/**
 * 根据路径设置对象属性值
 *
 * @description 支持点路径和数组索引语法，自动创建中间对象
 *
 * @param target - 目标对象
 * @param path - 属性路径
 * @param value - 要设置的值
 *
 * @example
 * ```ts
 * const obj = {};
 * setByPath(obj, 'a.b.c', 1);
 * // obj = { a: { b: { c: 1 } } }
 * ```
 */
export const setByPath = (
  target: Record<string, any> | undefined,
  path: string,
  value: any
) => {
  if (!target || !path) return;
  const keys = normalizePath(path).split(".").filter(Boolean);
  let cur = target;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (cur[k] == null || typeof cur[k] !== "object") {
      cur[k] = {};
    }
    cur = cur[k];
  }
  cur[keys[keys.length - 1]] = value;
};

/**
 * 解析表单项占位符
 *
 * @description 根据表单项类型生成默认占位符文案
 *
 * @param item - 表单项配置，包含 type、label、placeholder
 * @returns 占位符文案
 *
 * @example
 * ```ts
 * resolvePlaceholder({ type: 'input', label: '用户名' }); // '请输入用户名'
 * resolvePlaceholder({ type: 'select', label: '状态' }); // '请选择状态'
 * ```
 */
export const resolvePlaceholder = (
  item: Pick<BaseConfigItem, "type" | "label" | "placeholder">
) => {
  if (item.placeholder) return item.placeholder;
  const label = item.label || "";
  switch (item.type) {
    case "select":
    case "radio":
    case "date":
    case "time":
    case "number":
      return `请选择${label}`;
    case "upload":
      return `请上传${label}`;
    default:
      return `请输入${label}`;
  }
};

/**
 * 创建字段访问器
 *
 * @description 创建一个封装了 get/set 方法的访问器对象，
 * 用于统一管理表单字段的读写操作
 *
 * @param targetResolver - 目标对象解析函数，返回要操作的对象
 * @returns 包含 get 和 set 方法的访问器对象
 *
 * @example
 * ```ts
 * const accessor = createFieldAccessor(() => formData.value);
 *
 * // 读取值
 * const name = accessor.get('user.name');
 *
 * // 设置值
 * accessor.set('user.name', '张三');
 * ```
 */
export function createFieldAccessor(
  targetResolver: () => Record<string, any> | undefined
) {
  return {
    get: (path?: string) => {
      if (!path) return undefined;
      return getByPath(targetResolver(), path);
    },
    set: (path: string, value: any) => {
      if (!path) return;
      setByPath(targetResolver(), path, value);
    },
  };
}
