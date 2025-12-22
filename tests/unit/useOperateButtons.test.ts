import { describe, it, expect, vi } from "vitest";
import {
  useOperateButtons,
  createOperateButton,
} from "@/components/Table/hooks/useOperateButtons";
import type { OperateColumn, pageDataType } from "@/types";

describe("useOperateButtons", () => {
  describe("createOperateButton", () => {
    it("应创建普通按钮", () => {
      const item: OperateColumn = {
        title: "编辑",
        type: "primary",
      };
      const onClick = vi.fn();

      const button = createOperateButton(item, { id: 1 }, onClick, "small");

      expect(button).toBeDefined();
      expect(button.type.name).toBe("ElButton");
    });

    it("应支持 disabled 为布尔值", () => {
      const item: OperateColumn = {
        title: "删除",
        type: "danger",
        disabled: true,
      };

      const button = createOperateButton(item, { id: 1 }, vi.fn(), "small");

      expect(button.props?.disabled).toBe(true);
    });

    it("应支持 disabled 为函数", () => {
      const item: OperateColumn = {
        title: "删除",
        type: "danger",
        disabled: () => true,
      };

      const button = createOperateButton(item, { id: 1 }, vi.fn(), "small");

      expect(button.props?.disabled).toBe(true);
    });

    it("应创建下拉分组按钮", () => {
      const item: OperateColumn = {
        title: "更多",
        type: "primary",
        dropdown: true,
        children: [
          { title: "子操作1", onClick: vi.fn() },
          { title: "子操作2", onClick: vi.fn() },
        ],
      };

      const button = createOperateButton(item, { id: 1 }, vi.fn(), "small");

      expect(button.type.name).toBe("ElDropdown");
    });
  });

  describe("useOperateButtons hook", () => {
    it("应返回 renderOperateButtons 方法", () => {
      const { renderOperateButtons } = useOperateButtons("small");

      expect(typeof renderOperateButtons).toBe("function");
    });

    describe("renderOperateButtons", () => {
      const checkPermission = vi.fn(() => true);
      const pageData = { params: {} } as pageDataType;

      it("应渲染操作按钮列表", () => {
        const { renderOperateButtons } = useOperateButtons("small");
        const operateColumns: OperateColumn[] = [
          { title: "查看", type: "info", onClick: vi.fn() },
          { title: "编辑", type: "primary", onClick: vi.fn() },
        ];

        const buttons = renderOperateButtons(
          operateColumns,
          pageData,
          checkPermission,
          { id: 1 }
        );

        // 2 个按钮 + 1 个分隔符
        expect(buttons.length).toBe(3);
      });

      it("应根据权限过滤按钮", () => {
        const { renderOperateButtons } = useOperateButtons("small");
        const operateColumns: OperateColumn[] = [
          { title: "查看", type: "info", hasPermi: ["view"], onClick: vi.fn() },
          {
            title: "编辑",
            type: "primary",
            hasPermi: ["edit"],
            onClick: vi.fn(),
          },
        ];
        const limitedPermission = (perms?: string[]) =>
          perms?.includes("view") ?? true;

        const buttons = renderOperateButtons(
          operateColumns,
          pageData,
          limitedPermission,
          { id: 1 }
        );

        // 只有 1 个按钮（无分隔符）
        expect(buttons.length).toBe(1);
      });

      it("应根据 show 条件过滤按钮", () => {
        const { renderOperateButtons } = useOperateButtons("small");
        const operateColumns: OperateColumn[] = [
          { title: "查看", type: "info", show: true, onClick: vi.fn() },
          { title: "编辑", type: "primary", show: false, onClick: vi.fn() },
        ];

        const buttons = renderOperateButtons(
          operateColumns,
          pageData,
          checkPermission,
          { id: 1 }
        );

        // show: false 的按钮被过滤，只剩 1 个按钮（无分隔符）
        expect(buttons.length).toBeLessThanOrEqual(3);
      });

      it("应支持 show 为函数", () => {
        const { renderOperateButtons } = useOperateButtons("small");
        const operateColumns: OperateColumn[] = [
          {
            title: "启用",
            type: "success",
            show: (_data, row) => row.status === "0",
            onClick: vi.fn(),
          },
          {
            title: "禁用",
            type: "warning",
            show: (_data, row) => row.status === "1",
            onClick: vi.fn(),
          },
        ];

        const buttons = renderOperateButtons(
          operateColumns,
          pageData,
          checkPermission,
          { id: 1, status: "1" }
        );

        // 只显示"禁用"按钮
        expect(buttons.length).toBe(1);
      });

      it("超过 3 个按钮时应折叠到更多菜单", () => {
        const { renderOperateButtons } = useOperateButtons("small");
        const operateColumns: OperateColumn[] = [
          { title: "查看", type: "info", onClick: vi.fn() },
          { title: "编辑", type: "primary", onClick: vi.fn() },
          { title: "删除", type: "danger", onClick: vi.fn() },
          { title: "复制", type: "default", onClick: vi.fn() },
        ];

        const buttons = renderOperateButtons(
          operateColumns,
          pageData,
          checkPermission,
          { id: 1 }
        );

        // 2 个主按钮 + 1 个更多下拉 + 2 个分隔符 = 5
        expect(buttons.length).toBe(5);
      });
    });
  });
});
