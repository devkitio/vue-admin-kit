/**
 * @file useState 数据操作模块
 * @description 提供 CRUD 数据操作函数的创建工厂
 *
 * 本模块包含：
 * - createGetData: 创建数据查询函数
 * - createDelData: 创建数据删除函数
 * - createCrudOperation: 创建新增/更新操作函数
 * - createSelectChangeEvent: 创建选择变更处理函数
 * - createResetSearchParams: 创建搜索参数重置函数
 *
 * @internal
 */

import { ElMessage, ElMessageBox } from "element-plus";
import type {
  pageDataType,
  Logger,
  ParamsProvider,
  UseStateHandlers,
  ApiResponse,
} from "@/types";
import {
  buildResponseErrorHandler,
  emitCaughtError,
  emitSuccess,
} from "./callbacks";
import { checkRes } from "@/shared/utils/checkRes";
import { formatterListRes } from "@/shared/utils/formatterRes";

/**
 * 数据操作上下文
 * @description 数据操作函数的共享上下文
 * @template TEntity - 实体类型
 * @template TSearchParams - 搜索参数类型
 */
export interface DataOperationsContext<TEntity = any, TSearchParams = any> {
  /** 页面状态数据 */
  data: pageDataType<TEntity, TSearchParams>;
  /** 日志器 */
  logger: Required<Logger>;
  /** 请求处理器 */
  handlers: UseStateHandlers;
}

/**
 * 创建参数快照函数
 *
 * @description 返回一个函数，调用时返回当前参数的副本
 * 用于在异步操作中保存参数快照
 *
 * @param data - 页面状态数据
 * @returns 参数提供器函数
 *
 * @internal
 */
export const createParamsSnapshot = (data: pageDataType): ParamsProvider => {
  return () => ({ ...data.params });
};

/**
 * 创建数据查询函数
 *
 * @description 创建用于查询列表数据的函数
 * 会自动处理加载状态、错误提示、数据填充
 *
 * @template TEntity - 实体类型
 * @template TSearchParams - 搜索参数类型
 * @param ctx - 数据操作上下文
 * @returns getData 函数
 *
 * @example
 * ```typescript
 * const getData = createGetData(ctx);
 * await getData(api.list, (res) => {
 *   console.log('查询成功', res);
 * });
 * ```
 */
export function createGetData<TEntity = any, TSearchParams = any>(
  ctx: DataOperationsContext<TEntity, TSearchParams>
) {
  const { data, logger, handlers } = ctx;
  const safeParamsSnapshot = createParamsSnapshot(data);

  return async function getData(
    api: (params: any) => Promise<ApiResponse<TEntity[]> | any>,
    callbackFn?: (res: any) => void
  ) {
    // 校验 API 配置
    if (!api) {
      logger.error("缺少 list API 接口配置");
      return;
    }

    // 开启加载状态
    data.tableOptions!.loading = true;
    const paramsSnapshot: ParamsProvider = safeParamsSnapshot;

    try {
      // 应用参数转换器（如有）
      const requestParams = data.transformParams
        ? data.transformParams(data.params as TSearchParams)
        : data.params;

      // 发起请求
      const res = await api(requestParams);

      // 校验响应结果
      const ok = checkRes(res, {
        logger,
        onError: buildResponseErrorHandler(handlers, "list", paramsSnapshot),
      });

      // 响应失败则清空数据
      if (!ok) {
        data.tableOptions!.data = [];
        data.total = 0;
        return;
      }

      // 执行成功回调
      callbackFn?.({ res, params: data.params });

      // 解析响应数据
      let rows: TEntity[] = [];
      let total = 0;

      // 优先使用自定义转换器
      if (data.transformResponse) {
        const result = data.transformResponse(res);
        rows = result.rows;
        total = result.total;
      } else {
        // 使用默认格式化
        const result = formatterListRes(res);
        rows = result.rows;
        total = result.total;
      }

      // 更新表格数据
      data.tableOptions!.data = rows;
      data.total = total;

      // 空结果日志
      if (rows.length === 0) {
        logger.info("查询结果为空", paramsSnapshot());
      }

      // 触发成功回调
      emitSuccess(handlers, "list", res, paramsSnapshot);
    } catch (error) {
      // 请求异常处理
      logger.error("数据请求失败", error);
      ElMessage.error("数据请求失败，请稍后重试");
      data.tableOptions!.data = [];
      data.total = 0;
      emitCaughtError(handlers, "list", error, paramsSnapshot);
    } finally {
      // 关闭加载状态
      data.tableOptions!.loading = false;
    }
  };
}

/**
 * 创建数据删除函数
 *
 * @description 创建用于删除数据的函数
 * 支持单条删除和批量删除，会弹出确认框
 *
 * @template TEntity - 实体类型
 * @template TSearchParams - 搜索参数类型
 * @param ctx - 数据操作上下文
 * @param getData - 数据查询函数（删除后刷新列表）
 * @returns delData 函数
 *
 * @example
 * ```typescript
 * const delData = createDelData(ctx, getData);
 * // 单条删除
 * await delData(api.delete, api.list, row);
 * // 批量删除（使用 checkTableData）
 * await delData(api.delete, api.list);
 * ```
 */
export function createDelData<TEntity = any, TSearchParams = any>(
  ctx: DataOperationsContext<TEntity, TSearchParams>,
  getData: ReturnType<typeof createGetData>
) {
  const { data, logger, handlers } = ctx;

  return async function delData(
    delApi: (params: any) => Promise<ApiResponse | any>,
    getApi: (params: any) => Promise<ApiResponse<TEntity[]> | any>,
    row?: Record<string, any>,
    key: string = "id"
  ) {
    // 校验删除 API
    if (!delApi) {
      ElMessage.error("缺少删除API接口配置");
      logger.error("缺少删除 API 接口配置");
      return;
    }

    // 校验查询 API（删除后需刷新）
    if (!getApi) {
      ElMessage.error("缺少查询API接口配置");
      logger.error("缺少查询 API 接口配置");
      return;
    }

    let params: any = null;

    try {
      // 根据删除类型构建确认消息
      let confirmMessage = "确认删除已选中的数据？";
      if (row) {
        // 单条删除
        confirmMessage = "确认删除该条数据？";
      } else if (data.checkTableData?.length) {
        // 批量删除
        confirmMessage = `确认删除选中的 ${data.checkTableData.length} 条数据？`;
      } else {
        // 未选择数据
        ElMessage.warning("请选择要删除的数据");
        return;
      }

      // 弹出确认框
      const confirm = await ElMessageBox.confirm(
        confirmMessage + "删除后将无法恢复！",
        "删除确认",
        {
          confirmButtonText: "确定删除",
          cancelButtonText: "取消",
          type: "warning",
        }
      );

      // 用户取消
      if (!confirm) return;

      // 构建删除参数
      if (row) {
        // 单条：提取主键值
        params = row[key];
        if (!params) {
          ElMessage.error(`数据中缺少字段：${key}`);
          return;
        }
      } else {
        // 批量：提取所有主键值
        if (!data.checkTableData?.length) {
          ElMessage.warning("请选择要删除的数据");
          return;
        }
        params = data.checkTableData
          .map((item) => {
            const value = (item as any)[key];
            if (!value) {
              logger.warn(`数据项缺少字段：${key}`, item);
            }
            return value;
          })
          .filter(Boolean);

        // 无有效主键
        if (params.length === 0) {
          ElMessage.error("所选数据格式不正确，无法删除");
          return;
        }
      }

      // 创建参数快照
      const paramsProvider: ParamsProvider = () => ({
        key,
        payload: Array.isArray(params) ? [...params] : params,
      });

      // 执行删除请求
      const res = await delApi(params);

      // 校验响应
      const isSuccess = checkRes(res, {
        logger,
        onError: buildResponseErrorHandler(handlers, "delete", paramsProvider),
      });

      if (!isSuccess) {
        return;
      }

      // 提示成功
      const count = Array.isArray(params) ? params.length : 1;
      ElMessage.success(`成功删除 ${count} 条数据`);
      emitSuccess(handlers, "delete", res, paramsProvider);

      // 刷新列表数据
      await getData(getApi);
    } catch (error) {
      // 用户取消操作
      if (error === "cancel") {
        return;
      }

      // 删除异常处理
      logger.error("删除操作失败", error);
      ElMessage.error("删除失败，请稍后重试");

      const paramsProvider: ParamsProvider = () =>
        params
          ? { key, payload: Array.isArray(params) ? [...params] : params }
          : { key };
      emitCaughtError(handlers, "delete", error, paramsProvider);
    }
  };
}

/**
 * 创建 CRUD 操作函数
 *
 * @description 创建用于新增/更新数据的通用函数
 * 会自动处理成功/失败提示
 *
 * @template TEntity - 实体类型
 * @template TSearchParams - 搜索参数类型
 * @param ctx - 数据操作上下文
 * @returns crudOperation 函数
 *
 * @example
 * ```typescript
 * const crudOperation = createCrudOperation(ctx);
 * // 新增
 * const success = await crudOperation('add', api.add, formData);
 * // 更新
 * const success = await crudOperation('update', api.update, formData);
 * ```
 */
export function createCrudOperation<TEntity = any, TSearchParams = any>(
  ctx: DataOperationsContext<TEntity, TSearchParams>
) {
  const { logger, handlers } = ctx;

  return async function crudOperation(
    type: "add" | "update",
    api: (params: any) => Promise<ApiResponse | any>,
    formData: any
  ): Promise<boolean> {
    // 创建参数快照提供器
    const payloadProvider: ParamsProvider = () => {
      if (formData && typeof formData === "object") {
        return { ...formData } as Record<string, any>;
      }
      if (formData !== undefined && formData !== null) {
        return { payload: formData } as Record<string, any>;
      }
      return undefined;
    };

    // 操作类型标签
    const actionLabel = type === "add" ? "新增" : "更新";

    // 校验 API 配置
    if (!api) {
      ElMessage.error("缺少对应的 API 接口配置");
      logger.error(`${actionLabel}操作缺少 API 配置`);
      emitCaughtError(handlers, type, new Error("缺少 API"), payloadProvider);
      return false;
    }

    try {
      // 执行请求
      const res = await api(formData);

      // 校验响应
      const isSuccess = checkRes(res, {
        logger,
        onError: buildResponseErrorHandler(handlers, type, payloadProvider),
      });

      if (!isSuccess) {
        return false;
      }

      // 操作成功提示
      ElMessage.success(`${actionLabel}成功`);
      emitSuccess(handlers, type, res, payloadProvider);
      return true;
    } catch (error) {
      // 异常处理
      logger.error(`${actionLabel}操作失败`, error);
      ElMessage.error(`${actionLabel}失败，请稍后重试`);
      emitCaughtError(handlers, type, error, payloadProvider);
      return false;
    }
  };
}

/**
 * 创建选择变更事件处理函数
 *
 * @description 处理表格行选择变化，更新 checkTableData
 *
 * @param data - 页面状态数据
 * @returns selectChangeEvent 函数
 *
 * @example
 * ```typescript
 * const selectChangeEvent = createSelectChangeEvent(data);
 * // 绑定到表格的 checkbox-change 事件
 * // @checkbox-change="selectChangeEvent"
 * ```
 */
export function createSelectChangeEvent(data: pageDataType) {
  /**
   * 选择变更事件处理
   * @param selection - 当前选中的行数据数组
   */
  return function selectChangeEvent(selection: any[]) {
    // 同步选中数据到页面状态
    data.checkTableData = selection;
  };
}

/**
 * 创建搜索参数重置函数
 *
 * @description 重置搜索参数为空值，保留分页参数
 *
 * @param data - 页面状态数据
 * @returns resetSearchParams 函数
 *
 * @example
 * ```typescript
 * const resetSearchParams = createResetSearchParams(data);
 * // 重置所有搜索参数（保留分页）
 * resetSearchParams();
 * // 重置时排除某些字段
 * resetSearchParams(['pageNum', 'pageSize', 'status']);
 * ```
 */
export function createResetSearchParams(data: pageDataType) {
  /**
   * 重置搜索参数
   * @param excludeKeys - 不重置的字段列表，默认保留分页参数
   */
  return function resetSearchParams(
    excludeKeys: string[] = ["pageNum", "pageSize"]
  ) {
    // 无参数则跳过
    if (!data.params) return;

    // 创建参数副本
    const resetParams: Record<string, any> = { ...data.params };

    // 遍历重置非排除字段
    Object.keys(resetParams).forEach((key) => {
      if (!excludeKeys.includes(key)) {
        resetParams[key] = "";
      }
    });

    // 应用重置后的参数
    Object.assign(data.params, resetParams);

    // 重置到第一页
    data.params.pageNum = 1;
  };
}
