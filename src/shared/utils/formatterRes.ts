/**
 * @file 格式化响应结果
 * @description 统一提取 API 响应中的 data 数据
 * @module shared/utils/formatterRes
 */

/**
 * 列表数据载荷接口
 */
export interface ListPayload<T = any> {
  rows?: T[];
  list?: T[];
  total?: number;
  [key: string]: any;
}

/**
 * 标准响应格式
 */
interface StandardResponse<T = any> {
  code: number;
  msg?: string;
  data?: T;
  rows?: T extends any[] ? T : never; // 兼容旧版直接返回 rows 的情况
  total?: number;
}

/**
 * 元组响应格式 [error, data]
 */
type TupleResponse<T = any> = [any, T];

/**
 * 支持的响应类型
 */
type ResponseType<T = any> = StandardResponse<T> | TupleResponse<T>;

/**
 * 格式化响应结果，统一提取 data
 *
 * @description 支持两种响应格式的数据提取：
 * - 标准格式：{ code: 200, msg?: string, data?: any } -> 返回 data
 * - 元组格式：[error, data] -> 成功时返回 data，失败时返回 null
 *
 * @param res - API 响应对象或元组
 * @returns 提取的 data 数据，失败时返回 null
 */
export function formatterRes<T = any>(res: ResponseType<T>): T | null {
  // 处理元组格式 [error, data]
  if (Array.isArray(res)) {
    const [err, data] = res;
    // 无错误则返回数据
    if (!err) {
      return data ?? null;
    }
    // 有错误返回 null
    return null;
  }

  // 处理标准格式 { code, msg, data }
  if (res && typeof res === "object" && "code" in res && res.code === 200) {
    return res.data ?? null;
  }

  // 其他情况返回 null
  return null;
}

/**
 * 格式化列表响应结果
 *
 * @description 专门用于列表数据的响应格式化，返回 rows 和 total
 * 优先查找 res.data.rows/list，其次查找 res.rows
 *
 * @param res - API 响应对象或元组，泛型 T 为列表项的类型
 * @returns 包含 rows 和 total 的对象
 */
export function formatterListRes<T = any>(
  res: ResponseType<ListPayload<T> | T[]>
): { rows: T[]; total: number } {
  let data: ListPayload<T> | T[] | undefined | null;

  // 1. 提取数据主体
  if (Array.isArray(res)) {
    const [err, payload] = res;
    if (err) return { rows: [], total: 0 };
    data = payload;
  } else if (res && res.code === 200) {
    // 优先取 data，如果 data 不存在，尝试取外层的 rows (兼容旧逻辑)
    data = res.data;
    if (!data && Array.isArray(res.rows)) {
      return { rows: res.rows as unknown as T[], total: res.total || 0 };
    }
  } else {
    return { rows: [], total: 0 };
  }

  if (!data) return { rows: [], total: 0 };

  // 2. 解析列表结构
  // 情况 A: data 本身就是数组
  if (Array.isArray(data)) {
    return { rows: data, total: data.length };
  }

  // 情况 B: data 是对象，包含 rows 或 list
  if (typeof data === "object") {
    const rows = data.rows || data.list || [];
    const total = data.total || rows.length || 0;
    return { rows, total };
  }

  return { rows: [], total: 0 };
}

export default formatterRes;
