/*
 * @Date: 2025-11-25 15:15:09
 * @LastEditTime: 2025-11-26
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/hooks/useState/core.ts
 * @Description: useState 核心入口 - 组装各模块
 */
import { provide } from "vue";
import { mergeOperations } from "./configHelpers";
import { resolveLogger } from "./logger";
import { createPageState } from "./stateFactory";
import {
  createGetData,
  createDelData,
  createCrudOperation,
  createSelectChangeEvent,
  createResetSearchParams,
  type DataOperationsContext,
} from "./dataOperations";
import type {
  ColumnConfigItem,
  FormConfigItem,
  SearchConfigItem,
  UseStateHandlers,
  UseStateOptions,
} from "./types";

/**
 * useState - 页面状态管理 Hook
 *
 * @description 提供完整的 CRUD 页面状态管理，包括：
 * - 分页查询
 * - 数据删除（单条/批量）
 * - 新增/更新操作
 * - 选择状态管理
 * - 搜索参数重置
 *
 * @example
 * ```ts
 * const { data, getData, delData } = useState({
 *   searchConfig: [...],
 *   formConfig: [...],
 *   columnsConfig: [...],
 * });
 * ```
 */
export function useState<
  TSearch extends SearchConfigItem[] = SearchConfigItem[],
  TForm extends FormConfigItem[] = FormConfigItem[],
  TColumns extends ColumnConfigItem[] = ColumnConfigItem[]
>({
  params = {},
  tableOptions = {},
  searchConfig,
  formConfig,
  columnsConfig,
  provideName = "pageData",
  requestHandlers,
  logger: customLogger,
  ...otherData
}: UseStateOptions<TSearch, TForm, TColumns>) {
  // 初始化日志器
  const logger = resolveLogger(customLogger);

  // 初始化处理器
  const handlers: UseStateHandlers = requestHandlers || {};

  // 创建页面状态
  const data = createPageState({
    params,
    tableOptions,
    searchConfig,
    formConfig,
    columnsConfig,
    ...otherData,
  });

  // 创建操作上下文
  const ctx: DataOperationsContext = { data, logger, handlers };

  // 创建数据操作函数
  const getData = createGetData(ctx);
  const delData = createDelData(ctx, getData);
  const crudOperation = createCrudOperation(ctx);
  const selectChangeEvent = createSelectChangeEvent(data);
  const resetSearchParams = createResetSearchParams(data);

  // 自动集成操作
  function autoIntegrateOperations(
    pageTemplateRef: any,
    api?: any,
    permissions?: any
  ) {
    mergeOperations(data, pageTemplateRef, api, permissions);
  }

  // 将方法挂载到 data 对象上
  Object.assign(data, {
    getData,
    delData,
    resetSearchParams,
    crudOperation,
    selectChangeEvent,
  });

  // 提供给子组件
  provide(provideName, data);

  return {
    data,
    getData,
    delData,
    resetSearchParams,
    autoIntegrateOperations,
    crudOperation,
  };
}
