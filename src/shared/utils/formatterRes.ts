/*
 * @Date: 2025-12-12
 * @FilePath: /ruoyi/PageTemplate/src/shared/utils/formatterRes.ts
 * @Description: 格式化响应结果，统一提取 data
 */

/**
 * 标准响应格式
 */
interface StandardResponse<T = any> {
  code: number;
  msg?: string;
  data?: T;
  rows?: T[];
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
 *
 * @example
 * ```ts
 * // 标准格式
 * const res1 = { code: 200, data: { name: 'test' } };
 * const data1 = formatterRes(res1); // { name: 'test' }
 *
 * // 元组格式
 * const res2 = [null, { name: 'test' }];
 * const data2 = formatterRes(res2); // { name: 'test' }
 *
 * // 失败情况
 * const res3 = { code: 500, msg: '服务器错误' };
 * const data3 = formatterRes(res3); // null
 *
 * const res4 = [new Error('请求失败'), null];
 * const data4 = formatterRes(res4); // null
 * ```
 */
export function formatterRes<T = any>(res: ResponseType<T>): T | null {
  // 适配元组响应格式：[error, data]
  if (Array.isArray(res)) {
    const [err, data] = res;
    if (!err) {
      return data ?? null;
    }
    return null;
  }

  // 适配标准响应格式：{ code, msg, data }
  if (res.code === 200) {
    return res.data ?? null;
  }

  return null;
}

/**
 * 格式化列表响应结果
 *
 * @description 专门用于列表数据的响应格式化，返回 rows 和 total
 *
 * @param res - API 响应对象或元组
 * @returns 包含 rows 和 total 的对象
 *
 * @example
 * ```ts
 * const res = { code: 200, rows: [{id: 1}], total: 100 };
 * const { rows, total } = formatterListRes(res);
 * // rows: [{id: 1}], total: 100
 * ```
 */
export function formatterListRes<T = any>(
  res: ResponseType<T>
): { rows: T[]; total: number } {
  // 适配元组响应格式：[error, data]
  if (Array.isArray(res)) {
    const [err, data] = res;
    if (!err && data) {
      return {
        rows: (data as any).rows || (data as any).list || [],
        total: (data as any).total || 0,
      };
    }
    return { rows: [], total: 0 };
  }

  // 适配标准响应格式
  if (res.code === 200) {
    return {
      rows: res.rows || (res.data as any)?.list || [],
      total: res.total || (res.data as any)?.total || 0,
    };
  }

  return { rows: [], total: 0 };
}

export default formatterRes;
