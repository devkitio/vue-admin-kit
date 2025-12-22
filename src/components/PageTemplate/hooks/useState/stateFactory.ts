/**
 * @file useState 状态工厂
 * @description 创建页面状态对象的工厂函数
 *
 * 本模块负责：
 * 1. 创建响应式的页面状态对象
 * 2. 合并默认配置和用户配置
 * 3. 初始化分页参数和表格配置
 *
 * @internal
 */

import { reactive } from "vue";
import type {
  pageDataType,
  ColumnConfigItem,
  FormConfigItem,
  MaybeConfig,
  SearchConfigItem,
} from "@/types";
import { getAutoParams } from "./configHelpers";

/**
 * 状态工厂选项
 * @description createPageState 函数的参数类型
 * @template TEntity - 实体类型
 * @template TSearchParams - 搜索参数类型
 */
export interface StateFactoryOptions<TEntity = any, TSearchParams = any> {
  /** 初始查询参数 */
  params?: Partial<TSearchParams>;
  /** 表格配置 */
  tableOptions?: Record<string, any>;
  /** 搜索配置 */
  searchConfig?: MaybeConfig<SearchConfigItem[]>;
  /** 表单配置 */
  formConfig?: MaybeConfig<FormConfigItem[]>;
  /** 列配置 */
  columnsConfig?: ColumnConfigItem[];
  /** 参数转换钩子 */
  transformParams?: (params: TSearchParams) => any;
  /** 响应转换钩子 */
  transformResponse?: (response: any) => { rows: TEntity[]; total: number };
  /** 其他扩展属性 */
  [key: string]: any;
}

/**
 * 创建分页序号计算方法
 *
 * @description 根据当前分页参数计算行序号
 * 序号 = (当前页 - 1) * 每页条数 + 行索引 + 1
 *
 * @param data - 页面状态数据
 * @returns VXE-Table seqConfig 配置对象
 *
 * @internal
 */
const createSeqMethod = (data: pageDataType) => ({
  seqMethod({ rowIndex }: { rowIndex: number }) {
    return data.params!.pageSize * (data.params!.pageNum - 1) + rowIndex + 1;
  },
});

/**
 * 默认表格配置
 * @description VXE-Table 的默认配置项
 */
const defaultTableOptions = {
  /** 显示边框 */
  border: true,
  /** 打印配置 */
  printConfig: {},
  /** 导出配置 */
  exportConfig: {},
  /** 列配置 */
  columnConfig: {
    /** 允许调整列宽 */
    resizable: true,
  },
  /** 工具栏配置 */
  toolbarConfig: {
    /** 显示自定义列 */
    custom: true,
    /** 显示打印按钮 */
    print: true,
    /** 显示缩放按钮 */
    zoom: true,
    /** 插槽配置 */
    slots: {
      buttons: "toolbarButtons",
      tools: "toolbarTools",
    },
  },
  /** 自定义列配置 */
  customConfig: {
    /** 立即生效 */
    immediate: true,
  },
  /** 加载状态 */
  loading: false,
  /** 列配置数组 */
  columns: [],
  /** 表格数据 */
  data: [],
};

/**
 * 默认分页配置
 * @description 分页组件的默认配置
 */
const defaultPaginationConfig = {
  /** 每页条数选项 */
  pageSizes: [10, 15, 20, 30, 50, 100],
  /** 分页组件尺寸 */
  size: "default" as const,
};

/**
 * 创建页面状态对象
 *
 * @description 根据配置选项创建响应式的页面状态对象
 * 会自动合并默认配置和用户配置
 *
 * @param options - 状态工厂选项
 * @returns 响应式的页面状态对象
 *
 * @internal
 */
export function createPageState<TEntity = any, TSearchParams = any>(
  options: StateFactoryOptions<TEntity, TSearchParams>
): pageDataType<TEntity, TSearchParams> {
  // 解构配置选项
  const {
    params = {},
    tableOptions = {},
    searchConfig,
    formConfig,
    columnsConfig,
    ...otherData
  } = options;

  // 从搜索配置中提取自动参数
  const autoParams = getAutoParams(searchConfig);

  // 创建响应式状态对象
  const data = reactive({
    // 合并分页参数、自动参数、用户参数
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
    // 合并默认表格配置和用户配置
    tableOptions: {
      ...defaultTableOptions,
      ...tableOptions,
    },
    paginationConfig: { ...defaultPaginationConfig },
    ...otherData,
  }) as unknown as pageDataType<TEntity, TSearchParams>;

  // 设置序号计算方法（需要访问 data 计算分页序号）
  (data.tableOptions as any).seqConfig = createSeqMethod(data);

  return data;
}
