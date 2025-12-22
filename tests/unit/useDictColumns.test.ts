import { describe, it, expect, vi, beforeEach } from "vitest";
import { useDictColumns } from "@/components/Table/hooks/useDictColumns";
import { ref } from "vue";
import type { pageDataType } from "@/types";

// Mock dependencies
vi.mock("@/shared/hooks/useDict", () => {
  const { ref } = require("vue");
  return {
    preloadDicts: vi.fn().mockResolvedValue(undefined),
    useDictReactive: vi.fn().mockReturnValue({ dictData: ref({}) }),
  };
});

const mockDictManagerGet = vi.fn();
vi.mock("@/shared/utils/DictManager", () => ({
  getDictManager: () => ({
    get: mockDictManagerGet,
  }),
}));

vi.mock("@/components/PageTemplate", () => ({
  DictHelper: { name: 'DictHelper' }
}));

describe("useDictColumns", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDictManagerGet.mockReturnValue([]);
  });

  it("当没有配置 columns 时应返回空数组", () => {
    const pageData = {} as pageDataType;
    const { processedColumns } = useDictColumns(pageData);
    expect(processedColumns.value).toEqual([]);
  });

  it("当列配置没有 dictType 时应保持原样", () => {
    const columns = [{ field: "name", title: "Name" }];
    const pageData = { columnsConfig: columns } as any;
    const { processedColumns } = useDictColumns(pageData);
    
    expect(processedColumns.value).toEqual(columns);
  });

  it("当配置了 dictType 时应注入默认插槽", () => {
    const columns = [{ field: "status", title: "Status", dictType: "sys_status" }];
    const pageData = { columnsConfig: columns } as any;
    const { processedColumns } = useDictColumns(pageData);
    
    const processed = processedColumns.value[0];
    expect(processed.slots?.default).toBeDefined();
    expect(typeof processed.slots?.default).toBe("function");
  });

  it("当已有默认插槽时即使配置了 dictType 也不应覆盖", () => {
    const customSlot = () => "custom";
    const columns = [{ 
      field: "status", 
      title: "Status", 
      dictType: "sys_status",
      slots: { default: customSlot }
    }];
    const pageData = { columnsConfig: columns } as any;
    const { processedColumns } = useDictColumns(pageData);
    
    expect(processedColumns.value[0].slots?.default).toBe(customSlot);
  });

  it("当配置了 filtersDictType 时应自动生成 filters", () => {
    mockDictManagerGet.mockReturnValue([
      { label: "Normal", value: "0" },
      { label: "Disable", value: "1" }
    ]);
    
    const columns = [{ 
      field: "status", 
      title: "Status", 
      filtersDictType: "sys_status"
    }];
    const pageData = { columnsConfig: columns } as any;
    const { processedColumns } = useDictColumns(pageData);
    
    const processed = processedColumns.value[0];
    expect(processed.filters).toHaveLength(2);
    expect(processed.filters).toEqual([
      { label: "Normal", value: "0" },
      { label: "Disable", value: "1" }
    ]);
  });

  it("当已有 filters 时即使配置了 filtersDictType 也不应覆盖", () => {
    const customFilters = [{ label: "Custom", value: "99" }];
    const columns = [{ 
      field: "status", 
      title: "Status", 
      filtersDictType: "sys_status",
      filters: customFilters
    }];
    const pageData = { columnsConfig: columns } as any;
    const { processedColumns } = useDictColumns(pageData);
    
    expect(processedColumns.value[0].filters).toEqual(customFilters);
  });
});
