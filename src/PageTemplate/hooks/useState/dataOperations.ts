/*
 * @Date: 2025-11-26
 * @Description: useState 数据操作模块 - getData、delData、crudOperation
 */
import { ElMessage, ElMessageBox } from "element-plus";
import type { pageDataType } from "../../../Table/types";
import {
  buildResponseErrorHandler,
  emitCaughtError,
  emitSuccess,
} from "./callbacks";
import { checkRes } from "./checkRes";
import type { Logger, ParamsProvider, UseStateHandlers } from "./types";

export interface DataOperationsContext {
  data: pageDataType;
  logger: Required<Logger>;
  handlers: UseStateHandlers;
}

/**
 * 创建参数快照函数
 */
export const createParamsSnapshot = (data: pageDataType): ParamsProvider => {
  return () => ({ ...data.params });
};

/**
 * 获取数据操作
 */
export function createGetData(ctx: DataOperationsContext) {
  const { data, logger, handlers } = ctx;
  const safeParamsSnapshot = createParamsSnapshot(data);

  return async function getData(
    api: (params: any) => Promise<any>,
    callbackFn?: (res: any) => void
  ) {
    if (!api) {
      logger.error("缺少 list API 接口配置");
      return;
    }

    data.tableOptions!.loading = true;
    const paramsSnapshot: ParamsProvider = safeParamsSnapshot;

    try {
      const res = await api(data.params);
      const ok = checkRes(res, {
        logger,
        onError: buildResponseErrorHandler(handlers, "list", paramsSnapshot),
      });

      if (!ok) {
        data.tableOptions!.data = [];
        data.total = 0;
        return;
      }

      callbackFn?.({ res, params: data.params });

      data.tableOptions!.data = res.rows || [];
      data.total = res.total || 0;

      if (!res.rows || res.rows.length === 0) {
        logger.info("查询结果为空", paramsSnapshot());
      }

      emitSuccess(handlers, "list", res, paramsSnapshot);
    } catch (error) {
      logger.error("数据请求失败", error);
      ElMessage.error("数据请求失败，请稍后重试");
      data.tableOptions!.data = [];
      data.total = 0;
      emitCaughtError(handlers, "list", error, paramsSnapshot);
    } finally {
      data.tableOptions!.loading = false;
    }
  };
}

/**
 * 删除数据操作
 */
export function createDelData(
  ctx: DataOperationsContext,
  getData: ReturnType<typeof createGetData>
) {
  const { data, logger, handlers } = ctx;

  return async function delData(
    delApi: (params: any) => Promise<any>,
    getApi: (params: any) => Promise<any>,
    row?: Record<string, any>,
    key: string = "id"
  ) {
    if (!delApi) {
      ElMessage.error("缺少删除API接口配置");
      logger.error("缺少删除 API 接口配置");
      return;
    }

    if (!getApi) {
      ElMessage.error("缺少查询API接口配置");
      logger.error("缺少查询 API 接口配置");
      return;
    }

    let params: any = null;

    try {
      // 构建确认消息
      let confirmMessage = "确认删除已选中的数据？";
      if (row) {
        confirmMessage = "确认删除该条数据？";
      } else if (data.checkTableData?.length) {
        confirmMessage = `确认删除选中的 ${data.checkTableData.length} 条数据？`;
      } else {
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

      if (!confirm) return;

      // 构建删除参数
      if (row) {
        params = row[key];
        if (!params) {
          ElMessage.error(`数据中缺少字段：${key}`);
          return;
        }
      } else {
        if (!data.checkTableData?.length) {
          ElMessage.warning("请选择要删除的数据");
          return;
        }
        params = data.checkTableData
          .map((item) => {
            const value = item[key];
            if (!value) {
              logger.warn(`数据项缺少字段：${key}`, item);
            }
            return value;
          })
          .filter(Boolean);

        if (params.length === 0) {
          ElMessage.error("所选数据格式不正确，无法删除");
          return;
        }
      }

      const paramsProvider: ParamsProvider = () => ({
        key,
        payload: Array.isArray(params) ? [...params] : params,
      });

      // 执行删除
      const res = await delApi(params);
      const isSuccess = checkRes(res, {
        logger,
        onError: buildResponseErrorHandler(handlers, "delete", paramsProvider),
      });

      if (!isSuccess) {
        return;
      }

      const count = Array.isArray(params) ? params.length : 1;
      ElMessage.success(`成功删除 ${count} 条数据`);
      emitSuccess(handlers, "delete", res, paramsProvider);

      // 刷新列表
      await getData(getApi);
    } catch (error) {
      if (error === "cancel") {
        return;
      }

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
 * CRUD 操作（新增/更新）
 */
export function createCrudOperation(ctx: DataOperationsContext) {
  const { logger, handlers } = ctx;

  return async function crudOperation(
    type: "add" | "update",
    api: (params: any) => Promise<any>,
    formData: any
  ): Promise<boolean> {
    const payloadProvider: ParamsProvider = () => {
      if (formData && typeof formData === "object") {
        return { ...formData } as Record<string, any>;
      }
      if (formData !== undefined && formData !== null) {
        return { payload: formData } as Record<string, any>;
      }
      return undefined;
    };

    const actionLabel = type === "add" ? "新增" : "更新";

    if (!api) {
      ElMessage.error("缺少对应的 API 接口配置");
      logger.error(`${actionLabel}操作缺少 API 配置`);
      emitCaughtError(handlers, type, new Error("缺少 API"), payloadProvider);
      return false;
    }

    try {
      const res = await api(formData);
      const isSuccess = checkRes(res, {
        logger,
        onError: buildResponseErrorHandler(handlers, type, payloadProvider),
      });

      if (!isSuccess) {
        return false;
      }

      ElMessage.success(`${actionLabel}成功`);
      emitSuccess(handlers, type, res, payloadProvider);
      return true;
    } catch (error) {
      logger.error(`${actionLabel}操作失败`, error);
      ElMessage.error(`${actionLabel}失败，请稍后重试`);
      emitCaughtError(handlers, type, error, payloadProvider);
      return false;
    }
  };
}

/**
 * 选择变更事件处理
 */
export function createSelectChangeEvent(data: pageDataType) {
  return function selectChangeEvent(selection: any[]) {
    data.checkTableData = selection;
  };
}

/**
 * 重置搜索参数
 */
export function createResetSearchParams(data: pageDataType) {
  return function resetSearchParams(
    excludeKeys: string[] = ["pageNum", "pageSize"]
  ) {
    if (!data.params) return;

    const resetParams: Record<string, any> = { ...data.params };
    Object.keys(resetParams).forEach((key) => {
      if (!excludeKeys.includes(key)) {
        resetParams[key] = "";
      }
    });
    Object.assign(data.params, resetParams);
    data.params.pageNum = 1;
  };
}
