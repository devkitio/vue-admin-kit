/*
 * @Date: 2025-11-11 11:25:00
 * @Description: 动态表单/搜索字段工具
 */
import type { BaseConfigItem } from "../types";

export const normalizePath = (path: string) => path.replace(/\[(\w+)\]/g, ".$1");

export const getByPath = (target: Record<string, any> | undefined, path?: string) => {
  if (!target || !path) return undefined;
  const keys = normalizePath(path).split(".").filter(Boolean);
  return keys.reduce((prev, key) => (prev == null ? undefined : prev[key]), target);
};

export const setByPath = (target: Record<string, any> | undefined, path: string, value: any) => {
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

export const resolvePlaceholder = (item: Pick<BaseConfigItem, "type" | "label" | "placeholder">) => {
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

export function createFieldAccessor(targetResolver: () => Record<string, any> | undefined) {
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
