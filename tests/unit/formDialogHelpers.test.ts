import { describe, it, expect } from "vitest";
import { ref } from "vue";
import {
  formatWidth,
  getPlaceholder,
  createComponentBindings,
} from "@/PageTemplate/utils/formDialogHelpers";
import type { FormDialogConfigItem } from "@/PageTemplate/types";

describe("formDialogHelpers", () => {
  describe("formatWidth", () => {
    it("数字应转换为像素字符串", () => {
      expect(formatWidth(100)).toBe("100px");
      expect(formatWidth(0)).toBe("0px");
      expect(formatWidth(50.5)).toBe("50.5px");
    });

    it("字符串应原样返回", () => {
      expect(formatWidth("50%")).toBe("50%");
      expect(formatWidth("auto")).toBe("auto");
      expect(formatWidth("100px")).toBe("100px");
    });
  });

  describe("getPlaceholder", () => {
    it('input 类型应返回"请输入"前缀', () => {
      expect(
        getPlaceholder({
          type: "input",
          label: "用户名",
        } as FormDialogConfigItem)
      ).toBe("请输入用户名");
    });

    it('select 类型应返回"请选择"前缀', () => {
      expect(
        getPlaceholder({
          type: "select",
          label: "状态",
        } as FormDialogConfigItem)
      ).toBe("请选择状态");
    });

    it('date 类型应返回"请选择"前缀', () => {
      expect(
        getPlaceholder({ type: "date", label: "日期" } as FormDialogConfigItem)
      ).toBe("请选择日期");
    });

    it('upload 类型应返回"请上传"前缀', () => {
      expect(
        getPlaceholder({
          type: "upload",
          label: "文件",
        } as FormDialogConfigItem)
      ).toBe("请上传文件");
    });

    it('未知类型应返回"请输入"前缀', () => {
      expect(
        getPlaceholder({
          type: "unknown" as any,
          label: "内容",
        } as FormDialogConfigItem)
      ).toBe("请输入内容");
    });
  });

  describe("createComponentBindings", () => {
    it("getFormFieldValue 应获取简单字段值", () => {
      const formData = ref({ name: "张三", age: 25 });
      const isEdit = ref(false);

      const { getFormFieldValue } = createComponentBindings({
        formData,
        isEdit,
      });

      expect(getFormFieldValue({ prop: "name" } as FormDialogConfigItem)).toBe(
        "张三"
      );
      expect(getFormFieldValue({ prop: "age" } as FormDialogConfigItem)).toBe(
        25
      );
    });

    it("getFormFieldValue 应支持嵌套路径", () => {
      const formData = ref({
        user: { profile: { name: "李四" } },
      });
      const isEdit = ref(false);

      const { getFormFieldValue } = createComponentBindings({
        formData,
        isEdit,
      });

      expect(
        getFormFieldValue({ prop: "user.profile.name" } as FormDialogConfigItem)
      ).toBe("李四");
    });

    it("getFormFieldValue 应支持数组索引路径", () => {
      const formData = ref({
        items: [{ name: "第一项" }, { name: "第二项" }],
      });
      const isEdit = ref(false);

      const { getFormFieldValue } = createComponentBindings({
        formData,
        isEdit,
      });

      expect(
        getFormFieldValue({ prop: "items[0].name" } as FormDialogConfigItem)
      ).toBe("第一项");
      expect(
        getFormFieldValue({ prop: "items[1].name" } as FormDialogConfigItem)
      ).toBe("第二项");
    });

    it("getFormFieldValue 无 prop 应返回 undefined", () => {
      const formData = ref({ name: "张三" });
      const isEdit = ref(false);

      const { getFormFieldValue } = createComponentBindings({
        formData,
        isEdit,
      });

      expect(getFormFieldValue({} as FormDialogConfigItem)).toBeUndefined();
    });

    it("getComponentProps 应返回正确的 props", () => {
      const formData = ref({ status: "1" });
      const isEdit = ref(false);

      const { getComponentProps } = createComponentBindings({
        formData,
        isEdit,
      });

      const props = getComponentProps({
        prop: "status",
        type: "select",
        label: "状态",
        options: [{ label: "启用", value: "1" }],
      } as FormDialogConfigItem);

      expect(props.modelValue).toBe("1");
      expect(props.placeholder).toBe("请选择状态");
      expect(props.disabled).toBeFalsy();
      expect(props.options).toHaveLength(1);
      expect(props.isEdit).toBe(false);
    });

    it("getComponentProps 编辑态应处理 editDisabled", () => {
      const formData = ref({ id: 1 });
      const isEdit = ref(true);

      const { getComponentProps } = createComponentBindings({
        formData,
        isEdit,
      });

      const props = getComponentProps({
        prop: "id",
        type: "input",
        label: "ID",
        editDisabled: true,
      } as FormDialogConfigItem);

      expect(props.disabled).toBe(true);
    });

    it("getComponentEvents update:modelValue 应更新简单字段", () => {
      const formData = ref({ name: "" });
      const isEdit = ref(false);

      const { getComponentEvents } = createComponentBindings({
        formData,
        isEdit,
      });

      const events = getComponentEvents({
        prop: "name",
      } as FormDialogConfigItem);
      events["update:modelValue"]("新值");

      expect(formData.value.name).toBe("新值");
    });

    it("getComponentEvents update:modelValue 应更新嵌套字段", () => {
      const formData = ref({ user: { name: "" } });
      const isEdit = ref(false);

      const { getComponentEvents } = createComponentBindings({
        formData,
        isEdit,
      });

      const events = getComponentEvents({
        prop: "user.name",
      } as FormDialogConfigItem);
      events["update:modelValue"]("嵌套值");

      expect(formData.value.user.name).toBe("嵌套值");
    });

    it("getComponentEvents 应自动创建中间对象", () => {
      const formData = ref<any>({});
      const isEdit = ref(false);

      const { getComponentEvents } = createComponentBindings({
        formData,
        isEdit,
      });

      const events = getComponentEvents({
        prop: "a.b.c",
      } as FormDialogConfigItem);
      events["update:modelValue"]("深层值");

      expect(formData.value.a.b.c).toBe("深层值");
    });
  });
});
