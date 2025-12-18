import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  defineSearchConfig,
  defineFormConfig,
  defineColumnsConfig,
  defineOptionsColumns,
} from "@/shared/hooks/usePage/config";

// Mock componentMap
vi.mock("@/components/PageTemplate/utils/componentMap", () => ({
  getAllComponentTypes: () => [
    "input",
    "select",
    "date",
    "daterange",
    "textarea",
    "number",
    "radio",
    "checkbox",
    "switch",
    "upload",
    "editor",
    "cascader",
    "treeSelect",
    "slot",
  ],
}));

describe("usePage/config", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  describe("defineSearchConfig", () => {
    it("应返回配置和选项对象", () => {
      const config = [
        { type: "input", prop: "name", label: "名称" },
        { type: "select", prop: "status", label: "状态" },
      ];

      const result = defineSearchConfig(config);

      expect(result.config).toBe(config);
      expect(result.options).toEqual({});
    });

    it("应支持传入选项", () => {
      const config = [{ type: "input", prop: "name", label: "名称" }];
      const options = { labelWidth: "100px" };

      const result = defineSearchConfig(config, options);

      expect(result.options).toBe(options);
    });

    it("应支持所有有效的组件类型", () => {
      const config = [
        { type: "input", prop: "name", label: "名称" },
        { type: "select", prop: "status", label: "状态" },
        { type: "date", prop: "createTime", label: "创建时间" },
        { type: "daterange", prop: "dateRange", label: "日期范围" },
      ];

      const result = defineSearchConfig(config);

      expect(result.config).toHaveLength(4);
    });
  });

  describe("defineFormConfig", () => {
    it("应返回配置和选项对象", () => {
      const config = [
        { type: "input", prop: "name", label: "名称" },
        { type: "textarea", prop: "remark", label: "备注" },
      ];

      const result = defineFormConfig(config);

      expect(result.config).toBe(config);
      expect(result.options).toEqual({});
    });

    it("应支持传入选项", () => {
      const config = [{ type: "input", prop: "name", label: "名称" }];
      const options = { labelWidth: "120px", rules: {} };

      const result = defineFormConfig(config, options);

      expect(result.options).toBe(options);
    });

    it("应支持复杂表单配置", () => {
      const config = [
        { type: "input", prop: "name", label: "名称", required: true },
        { type: "select", prop: "type", label: "类型", dictType: "sys_type" },
        { type: "upload", prop: "files", label: "附件" },
        { type: "editor", prop: "content", label: "内容" },
      ];

      const result = defineFormConfig(config);

      expect(result.config).toHaveLength(4);
    });
  });

  describe("defineColumnsConfig", () => {
    it("应原样返回列配置", () => {
      const config = [
        { field: "name", title: "名称" },
        { field: "status", title: "状态" },
      ];

      const result = defineColumnsConfig(config);

      expect(result).toBe(config);
    });

    it("应支持复杂列配置", () => {
      const config = [
        { type: "seq", title: "序号", width: 60 },
        { type: "checkbox", width: 50 },
        { field: "name", title: "名称", minWidth: 200 },
        { field: "status", title: "状态", dictType: "sys_status" },
      ];

      const result = defineColumnsConfig(config);

      expect(result).toHaveLength(4);
    });
  });

  describe("defineOptionsColumns", () => {
    it("应原样返回操作列配置", () => {
      const config = [
        { title: "编辑", type: "primary", onClick: vi.fn() },
        { title: "删除", type: "danger", onClick: vi.fn() },
      ];

      const result = defineOptionsColumns(config);

      expect(result).toBe(config);
    });

    it("应支持完整的操作列配置", () => {
      const config = [
        {
          title: "查看",
          type: "info",
          link: true,
          hasPermi: ["system:user:query"],
          onClick: vi.fn(),
        },
        {
          title: "编辑",
          type: "primary",
          link: true,
          hasPermi: ["system:user:edit"],
          show: (data: any, row: any) => row.status === "1",
          onClick: vi.fn(),
        },
      ];

      const result = defineOptionsColumns(config);

      expect(result).toHaveLength(2);
    });
  });
});
