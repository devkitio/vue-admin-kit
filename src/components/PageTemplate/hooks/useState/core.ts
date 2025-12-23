/**
 * @file useState 核心入口
 * @description 页面状态管理 Hook 的核心实现
 *
 * 本模块负责：
 * 1. 创建页面状态对象
 * 2. 创建数据操作函数（getData、delData 等）
 * 3. 通过 provide 注入状态到子组件
 * 4. 自动集成 CRUD 操作
 *
 * @example
 * import { useState } from 'vue-admin-kit';
 *
 * const { data, getData, delData } = useState({
 *   api: { list, add, edit, delete },
 *   searchConfig: [...],
 *   formConfig: [...],
 *   columnsConfig: [...]
 * });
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
  pageDataType,
} from "@/types";

/**
 * 标准化 UI 配置
 * @description 将简写格式转换为完整格式
 * @example
 * // 简写格式
 * { searchCard: true, tableCard: false }
 * // 转换为
 * { searchCard: { show: true }, tableCard: { show: false } }
 */
function normalizeUiConfig(ui?: pageDataType["ui"]): {
  searchCard: { show: boolean };
  tableCard: { show: boolean };
} {
  const defaultConfig = {
    searchCard: { show: false },
    tableCard: { show: false },
  };

  if (!ui) return defaultConfig;

  return {
    searchCard:
      typeof ui.searchCard === "boolean"
        ? { show: ui.searchCard }
        : ui.searchCard ?? defaultConfig.searchCard,
    tableCard:
      typeof ui.tableCard === "boolean"
        ? { show: ui.tableCard }
        : ui.tableCard ?? defaultConfig.tableCard,
  };
}

/**
 * 页面状态管理 Hook
 *
 * @description 提供完整的 CRUD 页面状态管理，是 PageTemplate 组件的核心 Hook
 *
 * 功能包括：
 * - 分页查询（getData）
 * - 数据删除（delData，支持单条/批量）
 * - CRUD 操作封装（crudOperation）
 * - 选择状态管理（selectChangeEvent）
 * - 搜索参数重置（resetSearchParams）
 * - 自动集成操作按钮（autoIntegrateOperations）
 *
 * @template TEntity - 实体类型
 * @template TSearchParams - 搜索参数类型
 * @template TSearch - 搜索配置类型
 * @template TForm - 表单配置类型
 * @template TColumns - 列配置类型
 *
 * @param options - 配置选项
 * @param options.params - 初始查询参数
 * @param options.tableOptions - 表格配置
 * @param options.searchConfig - 搜索配置
 * @param options.formConfig - 表单配置
 * @param options.columnsConfig - 列配置
 * @param options.provideName - provide 注入名称，默认 'pageData'
 * @param options.requestHandlers - 请求处理器
 * @param options.logger - 自定义日志器
 *
 * @returns 包含状态和操作函数的对象
 *
 * @example
 * ```typescript
 * // 基础用法
 * const { data, getData, delData } = useState({
 *   api: {
 *     list: getListApi,
 *     add: addApi,
 *     edit: editApi,
 *     delete: deleteApi,
 *     detail: detailApi
 *   },
 *   searchConfig: defineSearchConfig([
 *     { type: 'input', prop: 'name', label: '名称' }
 *   ]),
 *   formConfig: defineFormConfig([
 *     { type: 'input', prop: 'name', label: '名称', required: true }
 *   ]),
 *   columnsConfig: defineColumnsConfig([
 *     { field: 'name', title: '名称' }
 *   ]),
 *   tableOptions: {
 *     operateColumns: [...],
 *     tableOperationConfig: [...]
 *   }
 * });
 *
 * // 手动刷新数据
 * getData(api.list);
 *
 * // 删除数据
 * delData([id1, id2], api.delete);
 * ```
 */
export function useState<
  TEntity = any,
  TSearchParams = any,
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
}: UseStateOptions<TEntity, TSearchParams, TSearch, TForm, TColumns>) {
  // 初始化日志器
  const logger = resolveLogger(customLogger);

  // 初始化处理器
  const handlers: UseStateHandlers = requestHandlers || {};

  // 标准化 UI 配置
  const normalizedUi = normalizeUiConfig(otherData.ui);

  // 创建页面状态
  const data = createPageState<TEntity, TSearchParams>({
    params,
    tableOptions,
    searchConfig,
    formConfig,
    columnsConfig,
    ...otherData,
    ui: normalizedUi,
  });

  // 创建操作上下文
  const ctx: DataOperationsContext<TEntity, TSearchParams> = {
    data,
    logger,
    handlers,
  };

  // 创建数据操作函数
  const getData = createGetData<TEntity, TSearchParams>(ctx);
  const delData = createDelData<TEntity, TSearchParams>(ctx, getData);
  const crudOperation = createCrudOperation<TEntity, TSearchParams>(ctx);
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
