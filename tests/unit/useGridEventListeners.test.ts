import { describe, it, expect, vi } from "vitest";
import { ref } from "vue";
import {
  useGridEventListeners,
  useGridAttrs,
} from "@/components/Table/hooks/useGridEventListeners";
import type { pageDataType } from "@/types";

describe("useGridEventListeners", () => {
  const createPageData = (options: Partial<pageDataType> = {}): pageDataType =>
    ({
      params: { pageNum: 1, pageSize: 15 },
      tableOptions: {
        columns: [],
        data: [],
      },
      ...options,
    } as pageDataType);

  describe("基础事件监听", () => {
    it("应收集父组件传入的事件监听器", () => {
      const pageData = createPageData();
      const attrs = {
        onCellClick: vi.fn(),
        onRowClick: vi.fn(),
      };
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        attrs,
        pageData,
        {},
        getData
      );

      expect(gridEventListeners.value).toHaveProperty("cell-click");
      expect(gridEventListeners.value).toHaveProperty("row-click");
    });

    it("应转发事件到父组件监听器", () => {
      const pageData = createPageData();
      const onCellClick = vi.fn();
      const attrs = { onCellClick };
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        attrs,
        pageData,
        {},
        getData
      );

      gridEventListeners.value["cell-click"]({ row: { id: 1 } });

      expect(onCellClick).toHaveBeenCalledWith({ row: { id: 1 } });
    });

    it("应支持事件拦截器", () => {
      const pageData = createPageData();
      const interceptor = vi.fn();
      const attrs = {};
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        attrs,
        pageData,
        { "cell-click": interceptor },
        getData
      );

      gridEventListeners.value["cell-click"]({ row: { id: 1 } });

      expect(interceptor).toHaveBeenCalled();
    });

    it("拦截器应在父组件监听器之前执行", () => {
      const pageData = createPageData();
      const callOrder: string[] = [];
      const interceptor = vi.fn(() => callOrder.push("interceptor"));
      const onCellClick = vi.fn(() => callOrder.push("parent"));
      const attrs = { onCellClick };
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        attrs,
        pageData,
        { "cell-click": interceptor },
        getData
      );

      gridEventListeners.value["cell-click"]({});

      expect(callOrder).toEqual(["interceptor", "parent"]);
    });
  });

  describe("排序事件", () => {
    it("有排序列时应处理排序事件", () => {
      const pageData = createPageData({
        tableOptions: {
          columns: [{ field: "name", title: "名称", sortable: true }],
          data: [],
        },
      });
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        {},
        pageData,
        {},
        getData
      );

      expect(gridEventListeners.value).toHaveProperty("sort-change");
    });

    it("排序变化时应更新 params 并刷新数据", () => {
      const pageData = createPageData({
        tableOptions: {
          columns: [{ field: "name", title: "名称", sortable: true }],
          data: [],
        },
      });
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        {},
        pageData,
        {},
        getData
      );

      gridEventListeners.value["sort-change"]({ field: "name", order: "asc" });

      expect(pageData.params?.orderByColumn).toBe("name");
      expect(pageData.params?.isAsc).toBe("asc");
      expect(getData).toHaveBeenCalled();
    });
  });

  describe("筛选事件", () => {
    it("有筛选列时应处理筛选事件", () => {
      const pageData = createPageData({
        tableOptions: {
          columns: [
            {
              field: "status",
              title: "状态",
              filters: [{ label: "启用", value: "1" }],
            },
          ],
          data: [],
        },
      });
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        {},
        pageData,
        {},
        getData
      );

      expect(gridEventListeners.value).toHaveProperty("filter-change");
    });

    it("筛选变化时应更新 params 并刷新数据", () => {
      const pageData = createPageData({
        tableOptions: {
          columns: [
            {
              field: "status",
              title: "状态",
              filters: [{ label: "启用", value: "1" }],
            },
          ],
          data: [],
        },
      });
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        {},
        pageData,
        {},
        getData
      );

      gridEventListeners.value["filter-change"]({
        filterList: [{ field: "status", values: ["1"] }],
      });

      expect(pageData.params?.status).toBe("1");
      expect(pageData.params?.pageNum).toBe(1);
      expect(getData).toHaveBeenCalled();
    });

    it("多个筛选值应用逗号连接", () => {
      const pageData = createPageData({
        tableOptions: {
          columns: [
            {
              field: "status",
              title: "状态",
              filters: [{ label: "1", value: "1" }],
            },
          ],
          data: [],
        },
      });
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        {},
        pageData,
        {},
        getData
      );

      gridEventListeners.value["filter-change"]({
        filterList: [{ field: "status", values: ["1", "2"] }],
      });

      expect(pageData.params?.status).toBe("1,2");
    });

    it("清除筛选时应删除对应参数", () => {
      const pageData = createPageData({
        tableOptions: {
          columns: [
            {
              field: "status",
              title: "状态",
              filters: [{ label: "1", value: "1" }],
            },
          ],
          data: [],
        },
      });
      pageData.params!.status = "1";
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        {},
        pageData,
        {},
        getData
      );

      gridEventListeners.value["filter-change"]({
        filterList: [],
      });

      expect(pageData.params?.status).toBeUndefined();
    });
  });

  describe("使用外部列配置", () => {
    it("应支持通过 ref 传入列配置", () => {
      const pageData = createPageData();
      const columns = ref([{ field: "name", title: "名称", sortable: true }]);
      const getData = vi.fn();

      const { gridEventListeners } = useGridEventListeners(
        {},
        pageData,
        {},
        getData,
        columns
      );

      expect(gridEventListeners.value).toHaveProperty("sort-change");
    });
  });
});

describe("useGridAttrs", () => {
  it("应过滤掉事件监听器", () => {
    const attrs = {
      border: true,
      stripe: true,
      onCellClick: vi.fn(),
      onRowClick: vi.fn(),
    };

    const gridAttrs = useGridAttrs(attrs);

    expect(gridAttrs.value).toEqual({
      border: true,
      stripe: true,
    });
    expect(gridAttrs.value).not.toHaveProperty("onCellClick");
    expect(gridAttrs.value).not.toHaveProperty("onRowClick");
  });

  it("应保留非事件属性", () => {
    const attrs = {
      height: 500,
      maxHeight: 800,
      "row-config": { isHover: true },
    };

    const gridAttrs = useGridAttrs(attrs);

    expect(gridAttrs.value).toEqual(attrs);
  });

  it("应排除 onUpdate: 和 onVnode 前缀", () => {
    const attrs = {
      "onUpdate:modelValue": vi.fn(),
      onVnodeMounted: vi.fn(),
      border: true,
    };

    const gridAttrs = useGridAttrs(attrs);

    expect(gridAttrs.value).toEqual({
      "onUpdate:modelValue": attrs["onUpdate:modelValue"],
      onVnodeMounted: attrs.onVnodeMounted,
      border: true,
    });
  });
});
