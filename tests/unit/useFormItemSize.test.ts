import { describe, it, expect } from "vitest";
import { ref, provide, h, defineComponent } from "vue";
import { mount } from "@vue/test-utils";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";

describe("useInjectedFormItemSize", () => {
  // 创建测试组件
  const createTestComponent = (
    injectedValue?: string,
    defaultSize?: string
  ) => {
    return defineComponent({
      setup() {
        if (injectedValue !== undefined) {
          provide("formItemSize", injectedValue);
        }
        return () => h(ChildComponent, { defaultSize });
      },
    });
  };

  const ChildComponent = defineComponent({
    props: {
      defaultSize: {
        type: String,
        default: "",
      },
    },
    setup(props) {
      const size = useInjectedFormItemSize(props.defaultSize as any);
      return { size };
    },
    template: "<div>{{ size }}</div>",
  });

  it("未注入时应返回默认值", () => {
    const wrapper = mount(createTestComponent(undefined, "default"));
    expect(wrapper.text()).toBe("default");
  });

  it("注入 small 应返回 small", () => {
    const wrapper = mount(createTestComponent("small"));
    expect(wrapper.text()).toBe("small");
  });

  it("注入 large 应返回 large", () => {
    const wrapper = mount(createTestComponent("large"));
    expect(wrapper.text()).toBe("large");
  });

  it("注入 default 应返回 default", () => {
    const wrapper = mount(createTestComponent("default"));
    expect(wrapper.text()).toBe("default");
  });

  it("注入空字符串应返回空字符串", () => {
    const wrapper = mount(createTestComponent(""));
    expect(wrapper.text()).toBe("");
  });

  it("注入无效值应返回默认值", () => {
    const wrapper = mount(createTestComponent("invalid" as any, "small"));
    expect(wrapper.text()).toBe("small");
  });
});
