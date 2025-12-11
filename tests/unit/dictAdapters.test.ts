import { describe, it, expect, beforeEach } from "vitest";
import {
  registerCustomAdapters,
  getCustomAdapter,
  getAllCustomAdapters,
  hasCustomAdapter,
} from "@/shared/utils/dictAdapters";

describe("dictAdapters", () => {
  beforeEach(() => {
    // 重置适配器
    registerCustomAdapters({});
  });

  describe("registerCustomAdapters", () => {
    it("应注册适配器", () => {
      const adapters = {
        user_list: {
          api: async () => [{ id: 1, name: "张三" }],
          transform: (data: any[]) =>
            data.map((item) => ({
              label: item.name,
              value: String(item.id),
            })),
        },
      };

      registerCustomAdapters(adapters);

      expect(hasCustomAdapter("user_list")).toBe(true);
    });

    it("重新注册应覆盖旧适配器", () => {
      registerCustomAdapters({
        type_a: { api: async () => [], transform: () => [] },
      });

      registerCustomAdapters({
        type_b: { api: async () => [], transform: () => [] },
      });

      expect(hasCustomAdapter("type_a")).toBe(false);
      expect(hasCustomAdapter("type_b")).toBe(true);
    });
  });

  describe("getCustomAdapter", () => {
    it("应返回已注册的适配器", () => {
      const mockApi = async () => [];
      const mockTransform = () => [];

      registerCustomAdapters({
        test_type: {
          api: mockApi,
          transform: mockTransform,
        },
      });

      const adapter = getCustomAdapter("test_type");

      expect(adapter).toBeDefined();
      expect(adapter?.api).toBe(mockApi);
      expect(adapter?.transform).toBe(mockTransform);
    });

    it("未注册的类型应返回 undefined", () => {
      expect(getCustomAdapter("not_exist")).toBeUndefined();
    });
  });

  describe("getAllCustomAdapters", () => {
    it("应返回所有适配器", () => {
      registerCustomAdapters({
        type_a: { api: async () => [], transform: () => [] },
        type_b: { api: async () => [], transform: () => [] },
      });

      const all = getAllCustomAdapters();

      expect(Object.keys(all)).toHaveLength(2);
      expect(all).toHaveProperty("type_a");
      expect(all).toHaveProperty("type_b");
    });

    it("无适配器时应返回空对象", () => {
      const all = getAllCustomAdapters();
      expect(Object.keys(all)).toHaveLength(0);
    });
  });

  describe("hasCustomAdapter", () => {
    it("存在时应返回 true", () => {
      registerCustomAdapters({
        exist_type: { api: async () => [], transform: () => [] },
      });

      expect(hasCustomAdapter("exist_type")).toBe(true);
    });

    it("不存在时应返回 false", () => {
      expect(hasCustomAdapter("not_exist")).toBe(false);
    });
  });

  describe("适配器功能", () => {
    it("transform 应正确转换数据", () => {
      const adapter = {
        api: async () => [
          { id: 1, userName: "张三" },
          { id: 2, userName: "李四" },
        ],
        transform: (data: any[]) =>
          data.map((item) => ({
            label: item.userName,
            value: String(item.id),
          })),
      };

      registerCustomAdapters({ user_list: adapter });

      const registered = getCustomAdapter("user_list");
      const result = registered?.transform([
        { id: 1, userName: "张三" },
        { id: 2, userName: "李四" },
      ]);

      expect(result).toEqual([
        { label: "张三", value: "1" },
        { label: "李四", value: "2" },
      ]);
    });

    it("params 函数应生成参数", () => {
      const adapter = {
        api: async () => [],
        params: (ctx: any) => ({ deptId: ctx?.deptId || 0 }),
        transform: () => [],
      };

      registerCustomAdapters({ dept_users: adapter });

      const registered = getCustomAdapter("dept_users");
      const params = registered?.params?.({ deptId: 100 });

      expect(params).toEqual({ deptId: 100 });
    });
  });
});
