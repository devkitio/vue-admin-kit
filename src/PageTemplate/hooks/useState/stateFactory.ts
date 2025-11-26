/*
 * @Date: 2025-11-26
 * @Description: useState 状态工厂 - 创建初始状态对象
 */
import { reactive } from "vue";
import type { pageDataType } from "../../../Table/types";
import type {
  ColumnConfigItem,
  FormConfigItem,
  MaybeConfig,
  SearchConfigItem,
} from "./types";
import { getAutoParams } from "./configHelpers";

export interface StateFactoryOptions {
  params?: Record<string, any>;
  tableOptions?: Record<string, any>;
  searchConfig?: MaybeConfig<SearchConfigItem[]>;
  formConfig?: MaybeConfig<FormConfigItem[]>;
  columnsConfig?: ColumnConfigItem[];
  [key: string]: any;
}

/**
 * 创建分页序号计算方法
 */
const createSeqMethod = (data: pageDataType) => ({
  seqMethod({ rowIndex }: { rowIndex: number }) {
    return data.params!.pageSize * (data.params!.pageNum - 1) + rowIndex + 1;
  },
});

/**
 * 默认表格配置
 */
const defaultTableOptions = {
  border: true,
  printConfig: {},
  exportConfig: {},
  columnConfig: {
    resizable: true,
  },
  toolbarConfig: {
    custom: true,
    print: true,
    zoom: true,
    slots: {
      buttons: "toolbarButtons",
      tools: "toolbarTools",
    },
  },
  customConfig: {
    immediate: true,
  },
  loading: false,
  columns: [],
  data: [],
};

/**
 * 默认分页配置
 */
const defaultPaginationConfig = {
  pageSizes: [10, 15, 20, 30, 50, 100],
  size: "default" as const,
};

/**
 * 创建页面状态对象
 */
export function createPageState(options: StateFactoryOptions): pageDataType {
  const {
    params = {},
    tableOptions = {},
    searchConfig,
    formConfig,
    columnsConfig,
    ...otherData
  } = options;

  const autoParams = getAutoParams(searchConfig);

  const data: pageDataType = reactive({
    params: {
      pageNum: 1,
      pageSize: 15,
      ...autoParams,
      ...params,
    },
    total: 0,
    checkTableData: [],
    showSearch: true,
    searchConfig,
    formConfig,
    columnsConfig,
    tableOptions: {
      ...defaultTableOptions,
      ...tableOptions,
    },
    paginationConfig: { ...defaultPaginationConfig },
    ...otherData,
  });

  // 设置序号计算方法（需要访问 data）
  data.tableOptions!.seqConfig = createSeqMethod(data);

  return data;
}
