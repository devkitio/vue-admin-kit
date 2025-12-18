import { describe, it, expect } from 'vitest';
import { formatterRes, formatterListRes } from '../../src/shared/utils/formatterRes';

describe('formatterRes', () => {
  it('should handle standard response format', () => {
    const res = { code: 200, data: { id: 1 }, msg: 'success' };
    expect(formatterRes(res)).toEqual({ id: 1 });
  });

  it('should handle tuple response format', () => {
    const res: [any, any] = [null, { id: 1 }];
    expect(formatterRes(res)).toEqual({ id: 1 });
  });

  it('should return null for error tuple', () => {
    const res: [any, any] = [new Error('fail'), null];
    expect(formatterRes(res)).toBeNull();
  });

  it('should return null for non-200 code', () => {
    const res = { code: 500, msg: 'error' };
    expect(formatterRes(res)).toBeNull();
  });
});

describe('formatterListRes', () => {
  it('should handle standard list response with rows', () => {
    const res = { code: 200, rows: [{ id: 1 }], total: 1 };
    expect(formatterListRes(res)).toEqual({ rows: [{ id: 1 }], total: 1 });
  });

  it('should handle standard list response with data.list', () => {
    const res = { code: 200, data: { list: [{ id: 1 }], total: 1 } };
    expect(formatterListRes(res)).toEqual({ rows: [{ id: 1 }], total: 1 });
  });

  it('should handle tuple list response', () => {
    const res: [any, any] = [null, { rows: [{ id: 1 }], total: 1 }];
    expect(formatterListRes(res)).toEqual({ rows: [{ id: 1 }], total: 1 });
  });

  it('should handle simple array in data', () => {
    const res = { code: 200, data: [{ id: 1 }, { id: 2 }] };
    expect(formatterListRes(res)).toEqual({ rows: [{ id: 1 }, { id: 2 }], total: 2 });
  });

  it('should return empty list on error', () => {
    const res = { code: 500 };
    expect(formatterListRes(res)).toEqual({ rows: [], total: 0 });
  });
  
  it('should handle legacy rows in standard response', () => {
      // 模拟一些旧接口可能直接返回 rows 但没有 data
      const res = { code: 200, rows: [{ id: 1 }], total: 10 };
      expect(formatterListRes(res)).toEqual({ rows: [{ id: 1 }], total: 10 });
  });
});
