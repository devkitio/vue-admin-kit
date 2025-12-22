import { describe, it, expect, vi } from "vitest";
import { ref } from "vue";
import { useTableConfig } from "@/components/Table/hooks/useTableConfig";
import type { pageDataType, ColumnConfigItem, OperateColumn } from "@/types";

describe("useTableConfig", () => {
  const createPageData = (
    options: Partial<pageDataType["tableOptions"]> = {}
  ): pageDataType =>
    ({
      params: {},
      tableOptions: {
        columns: [],
        data: [],
        ...options,
      },
    } as pageDataType);

  const checkPermission = vi.fn(() => true);

  describe("baseTableOptions", () => {
    it("应返回表格基础配置", () => {
      const pageData = createPageData({ border: true });
      const { baseTableOptions } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      expect(baseTableOptions.value).toBe(pageData.tableOptions);
    });
  });

  describe("tableColumnsConfig", () => {
    it("应为列添加默认属性", () => {
      const columns: ColumnConfigItem[] = [
        { field: "name", title: "名称" },
        { field: "status", title: "状态" },
      ];
      const pageData = createPageData({ columns });
      const { tableColumnsConfig } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      expect(tableColumnsConfig.value[0].showOverflow).toBe("tooltip");
      expect(tableColumnsConfig.value[0].minWidth).toBe(200);
    });

    it("用户配置应覆盖默认值", () => {
      const columns: ColumnConfigItem[] = [
        { field: "name", title: "名称", minWidth: 300, showOverflow: false },
      ];
      const pageData = createPageData({ columns });
      const { tableColumnsConfig } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      expect(tableColumnsConfig.value[0].minWidth).toBe(300);
      expect(tableColumnsConfig.value[0].showOverflow).toBe(false);
    });

    it("应优先使用外部传入的列配置", () => {
      const pageData = createPageData({
        columns: [{ field: "internal", title: "内部" }],
      });
      const externalColumns = ref<ColumnConfigItem[]>([
        { field: "external", title: "外部" },
      ]);

      const { tableColumnsConfig } = useTableConfig(
        pageData,
        checkPermission,
        "small",
        externalColumns
      );

      expect(tableColumnsConfig.value[0].field).toBe("external");
    });
  });

  describe("operateColumnConfig", () => {
    it("无操作列时应返回 null", () => {
      const pageData = createPageData({ operateColumns: [] });
      const { operateColumnConfig } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      expect(operateColumnConfig.value).toBe(null);
    });

    it("应生成操作列配置", () => {
      const operateColumns: OperateColumn[] = [
        { title: "编辑", type: "primary", onClick: vi.fn() },
        { title: "删除", type: "danger", onClick: vi.fn() },
      ];
      const pageData = createPageData({ operateColumns });
      const { operateColumnConfig } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      expect(operateColumnConfig.value).not.toBe(null);
      expect(operateColumnConfig.value?.field).toBe("option");
      expect(operateColumnConfig.value?.title).toBe("操作");
      expect(operateColumnConfig.value?.fixed).toBe("right");
    });

    it("应根据权限过滤操作列", () => {
      const operateColumns: OperateColumn[] = [
        {
          title: "编辑",
          type: "primary",
          hasPermi: ["edit"],
          onClick: vi.fn(),
        },
        {
          title: "删除",
          type: "danger",
          hasPermi: ["delete"],
          onClick: vi.fn(),
        },
      ];
      const pageData = createPageData({ operateColumns });
      const noPermission = () => false;

      const { operateColumnConfig } = useTableConfig(
        pageData,
        noPermission,
        "small"
      );

      // 所有按钮都被过滤，宽度可能为负数或 0
      expect(operateColumnConfig.value?.width).toBeLessThanOrEqual(0);
    });

    it("应根据 show 条件过滤操作列", () => {
      const operateColumns: OperateColumn[] = [
        { title: "编辑", type: "primary", show: true, onClick: vi.fn() },
        { title: "删除", type: "danger", show: false, onClick: vi.fn() },
      ];
      const pageData = createPageData({ operateColumns });
      const { operateColumnConfig } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      // 只有一个按钮显示
      expect(operateColumnConfig.value?.width).toBeGreaterThan(0);
    });

    it("应根据按钮数量计算宽度", () => {
      const operateColumns: OperateColumn[] = [
        { title: "查看", type: "info", onClick: vi.fn() },
        { title: "编辑", type: "primary", onClick: vi.fn() },
        { title: "删除", type: "danger", onClick: vi.fn() },
      ];
      const pageData = createPageData({ operateColumns });
      const { operateColumnConfig } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      // 3 个按钮时，前 2 个显示 + "更多"
      expect(operateColumnConfig.value?.width).toBeGreaterThan(100);
    });
  });

  describe("finalColumns", () => {
    it("应合并基础列和操作列", () => {
      const columns: ColumnConfigItem[] = [{ field: "name", title: "名称" }];
      const operateColumns: OperateColumn[] = [
        { title: "编辑", type: "primary", onClick: vi.fn() },
      ];
      const pageData = createPageData({ columns, operateColumns });
      const { finalColumns } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      expect(finalColumns.value.length).toBe(2);
      expect(finalColumns.value[0].field).toBe("name");
      expect(finalColumns.value[1].field).toBe("option");
    });

    it("应根据 show 函数过滤列", () => {
      // 注意：源码逻辑是 if (!column.show) return true
      // 只有 show 为函数且返回 false 时才会过滤
      const columns: ColumnConfigItem[] = [
        { field: "name", title: "名称", show: true },
        { field: "hidden", title: "隐藏列", show: () => false },
      ];
      const pageData = createPageData({ columns, operateColumns: [] });
      const { finalColumns } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      // 验证 hidden 列被过滤（show 函数返回 false）
      const fields = finalColumns.value
        .map((c: any) => c.field)
        .filter(Boolean);
      expect(fields).toContain("name");
      expect(fields).not.toContain("hidden");
    });

    it("应支持 show 为函数", () => {
      const columns: ColumnConfigItem[] = [
        {
          field: "conditional",
          title: "条件列",
          show: ({ pageData }) => pageData.params?.showColumn === true,
        },
      ];
      const pageData = createPageData({ columns });
      pageData.params = { showColumn: false };

      const { finalColumns } = useTableConfig(
        pageData,
        checkPermission,
        "small"
      );

      expect(finalColumns.value.length).toBe(0);
    });
  });
});
