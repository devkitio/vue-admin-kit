/*
 * @Date: 2025-11-05 09:56:40
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/utils/rewriteEditTitle.ts
 * @Description: 编辑标题重写工具方法
 */

// 占位匹配：全角【】或半角[]，全局替换
const PLACEHOLDER_RE = /【([^】]+)】|\[([^\]]+)\]/g;

export interface RewriteOptions {
  // 缺值时的兜底：字符串或函数；默认保留原占位不变
  fallback?:
    | string
    | ((ctx: {
        key: string;
        bracket: "cn" | "en";
        original: string;
      }) => string);
  // 是否允许点路径取值：a.b[0].c，默认 true
  allowPath?: boolean;
  // 按 key 定制格式化
  formatters?: Record<
    string,
    (value: unknown, row: Record<string, unknown>) => string
  >;
}

// 规整 key：去掉 row.value./row. 前缀与首尾空白
function normalizeKey(raw: string): string {
  let k = raw.trim();
  if (k.startsWith("row.value.")) return k.slice("row.value.".length);
  if (k.startsWith("row.")) return k.slice("row.".length);
  return k;
}

// 简易点路径取值：支持 a.b[0].c
function getByPath(obj: any, path: string): unknown {
  if (!path) return undefined;
  const norm = path.replace(/\[(\d+)\]/g, ".$1");
  return norm
    .split(".")
    .reduce((acc: any, cur) => (acc == null ? acc : acc[cur]), obj);
}

// 值转字符串：数组合并，其他走 String
function toDisplay(
  value: unknown,
  key: string,
  row: Record<string, unknown>,
  opts?: RewriteOptions
): string | undefined {
  const fmt = opts?.formatters?.[key];
  const v = fmt ? fmt(value, row) : value;
  if (v == null) return undefined;
  if (Array.isArray(v)) return v.join(",");
  return String(v);
}

export function rewriteEditTitle(
  editTitle: string | null | undefined,
  row: Record<string, unknown>,
  opts?: RewriteOptions
): string {
  const s = editTitle ?? "";
  return s.replace(PLACEHOLDER_RE, (match, g1, g2) => {
    const rawKey = (g1 ?? g2 ?? "").trim();
    if (!rawKey) return match;

    const key = normalizeKey(rawKey);
    const usePath = opts?.allowPath !== false;
    const rawValue = usePath ? getByPath(row, key) : (row as any)?.[key];
    const text = toDisplay(rawValue, key, row, opts);

    if (text == null) {
      if (typeof opts?.fallback === "function") {
        return opts.fallback({
          key: rawKey,
          bracket: match.startsWith("【") ? "cn" : "en",
          original: match,
        });
      }
      if (typeof opts?.fallback === "string") return opts.fallback;
      return match; // 默认保留原占位
    }
    return match.startsWith("【") ? `【${text}】` : `[${text}]`;
  });
}
