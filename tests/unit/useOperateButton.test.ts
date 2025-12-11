import { describe, it, expect, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { defineComponent, h } from "vue";
import { createOperateButton } from "@/Table/hooks/useOperateButton";
import type { OperateColumn } from "@/Table/types";

// 模拟 Element Plus 组件
vi.mock("element-plus", () => ({
  ElButton: defineComponent({
    props: ["type", "size", "disabled", "icon", "text", "link"],
    emits: ["click"],
    setup(props, { slots, emit }) {
      return () =>
        h(
          "button",
          {
            class: `el-button el-button--${props.type}`,
            disabled: props.disabled,
            onClick: () => emit("click"),
          },
          slots.default?.()
        );
    },
  }),
  ElDropdown: defineComponent({
    props: ["type", "size", "disabled", "splitButton"],
    emits: ["click"],
    setup(props, { slots, emit }) {
      return () =>
        h("div", { class: "el-dropdown" }, [
          h("button", { onClick: () => emit("click") }, slots.default?.()),
          slots.dropdown?.(),
        ]);
    },
  }),
  ElDropdownMenu: defineComponent({
    setup(_, { slots }) {
      return () => h("div", { class: "el-dropdown-menu" }, slots.default?.());
    },
  }),
  ElDropdownItem: defineComponent({
    emits: ["click"],
    setup(_, { slots, emit }) {
      return () =>
        h(
          "div",
          {
            class: "el-dropdown-item",
            onClick: () => emit("click"),
          },
          slots.default?.()
        );
    },
  }),
}));

describe("createOperateButton", () => {
  const mockRow = { id: 1, name: "测试" };

  describe("普通按钮", () => {
    it("应创建基础按钮", () => {
      const onClick = vi.fn();
      const item: OperateColumn = { title: "编辑" };

      const vnode = createOperateButton(item, mockRow, onClick, "small");
      const wrapper = mount({ render: () => vnode });

      expect(wrapper.text()).toBe("编辑");
    });

    it("应传递按钮类型", () => {
      const onClick = vi.fn();
      const item: OperateColumn = { title: "删除", type: "danger" };

      const vnode = createOperateButton(item, mockRow, onClick, "small");
      const wrapper = mount({ render: () => vnode });

      expect(wrapper.find(".el-button--danger").exists()).toBe(true);
    });

    it("点击应触发回调", async () => {
      const onClick = vi.fn();
      const item: OperateColumn = { title: "编辑" };

      const vnode = createOperateButton(item, mockRow, onClick, "small");
      const wrapper = mount({ render: () => vnode });

      await wrapper.find("button").trigger("click");

      expect(onClick).toHaveBeenCalledWith(mockRow);
    });

    it("disabled 为 true 时应禁用", () => {
      const onClick = vi.fn();
      const item: OperateColumn = { title: "编辑", disabled: true };

      const vnode = createOperateButton(item, mockRow, onClick, "small");
      const wrapper = mount({ render: () => vnode });

      expect(wrapper.find("button").attributes("disabled")).toBeDefined();
    });

    it("disabled 为函数时应调用函数", () => {
      const onClick = vi.fn();
      const disabledFn = vi.fn().mockReturnValue(true);
      const item: OperateColumn = { title: "编辑", disabled: disabledFn };

      createOperateButton(item, mockRow, onClick, "small");

      expect(disabledFn).toHaveBeenCalled();
    });
  });

  describe("下拉按钮", () => {
    it("应创建下拉按钮", () => {
      const onClick = vi.fn();
      const item: OperateColumn = {
        title: "更多",
        dropdown: true,
        children: [
          { title: "选项1", onClick: vi.fn() },
          { title: "选项2", onClick: vi.fn() },
        ],
      };

      const vnode = createOperateButton(item, mockRow, onClick, "small");
      const wrapper = mount({ render: () => vnode });

      expect(wrapper.find(".el-dropdown").exists()).toBe(true);
      expect(wrapper.text()).toContain("更多");
    });

    it("应渲染子菜单项", () => {
      const onClick = vi.fn();
      const item: OperateColumn = {
        title: "更多",
        dropdown: true,
        children: [
          { title: "编辑", onClick: vi.fn() },
          { title: "删除", onClick: vi.fn() },
        ],
      };

      const vnode = createOperateButton(item, mockRow, onClick, "small");
      const wrapper = mount({ render: () => vnode });

      expect(wrapper.text()).toContain("编辑");
      expect(wrapper.text()).toContain("删除");
    });
  });
});
