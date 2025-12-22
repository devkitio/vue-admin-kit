import { describe, it, expect } from "vitest";
import { useConfigNormalization } from "@/components/PageTemplate/hooks/useConfigNormalization";
import { ref } from "vue";

describe("useConfigNormalization", () => {
  it("应正确处理数组格式的配置", () => {
    const rawConfig = ref<any[]>([{ prop: "name" }]);
    const { actualConfig, options } = useConfigNormalization(rawConfig, { labelWidth: 100 });

    expect(actualConfig.value).toEqual([{ prop: "name" }]);
    expect(options.value).toEqual({ labelWidth: 100 });
  });

  it("应正确处理对象格式的配置 (config + options)", () => {
    const rawConfig = ref({
      config: [{ prop: "age" }],
      options: { labelWidth: 120 }
    });
    const { actualConfig, options } = useConfigNormalization(rawConfig as any, { labelWidth: 80 });

    expect(actualConfig.value).toEqual([{ prop: "age" }]);
    expect(options.value).toEqual({ labelWidth: 120 });
  });

  it("当配置为 undefined 时应返回默认值", () => {
    const rawConfig = ref(undefined);
    const { actualConfig, options } = useConfigNormalization(rawConfig, { labelWidth: 80 });

    expect(actualConfig.value).toEqual([]);
    expect(options.value).toEqual({ labelWidth: 80 });
  });
});
