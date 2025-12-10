/*
 * @Date: 2025-11-05 09:56:40
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/utils/rewriteEditTitle.ts
 * @Description: 编辑标题重写工具方法
 */

/**
 * 占位符匹配正则
 * @description 匹配全角【】或半角[]包裹的占位符
 * @internal
 */
const PLACEHOLDER_RE = /【([^】]+)】|\[([^\]]+)\]/g;

/**
 * 标题重写选项
 */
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

/**
 * 重写编辑标题
 *
 * @description 将标题中的占位符替换为行数据中的实际值。
 * 支持全角【】和半角[]两种占位符格式
 *
 * @param editTitle - 原始标题，包含占位符
 * @param row - 行数据对象，用于提取占位符对应的值
 * @param opts - 可选的重写选项
 * @returns 替换后的标题字符串
 *
 * @example
 * ```ts
 * // 基本用法
 * rewriteEditTitle('编辑【name】', { name: '张三' });
 * // 返回: '编辑【张三】'
 *
 * // 支持点路径
 * rewriteEditTitle('编辑[user.name]', { user: { name: '李四' } });
 * // 返回: '编辑[李四]'
 *
 * // 自定义格式化
 * rewriteEditTitle('编辑【createTime】', { createTime: 1234567890 }, {
 *   formatters: {
 *     createTime: (v) => dayjs(v).format('YYYY-MM-DD')
 *   }
 * });
 * ```
 */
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
