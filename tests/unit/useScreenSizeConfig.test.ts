import { describe, it, expect } from "vitest";
import {
  useScreenSizeConfig,
  useScreenSizeStore,
} from "@/shared/hooks/useScreenSizeConfig";

describe("useScreenSizeConfig", () => {
  it("应返回默认尺寸 default", () => {
    const { screenSize, formItemSize } = useScreenSizeConfig();

    expect(screenSize.value).toBe("default");
    expect(formItemSize.value).toBe("default");
  });

  it("修改 screenSize 应同步 formItemSize", () => {
    const { screenSize, formItemSize } = useScreenSizeConfig();

    screenSize.value = "small";
    expect(formItemSize.value).toBe("small");

    screenSize.value = "large";
    expect(formItemSize.value).toBe("large");
  });

  it("多个实例应相互独立", () => {
    const config1 = useScreenSizeConfig();
    const config2 = useScreenSizeConfig();

    config1.screenSize.value = "small";

    expect(config1.screenSize.value).toBe("small");
    expect(config2.screenSize.value).toBe("default");
  });
});

describe("useScreenSizeStore", () => {
  it("应是 useScreenSizeConfig 的别名", () => {
    expect(useScreenSizeStore).toBe(useScreenSizeConfig);
  });

  it("应返回相同的接口", () => {
    const result = useScreenSizeStore();

    expect(result).toHaveProperty("screenSize");
    expect(result).toHaveProperty("formItemSize");
  });
});
