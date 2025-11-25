/*
 * @Date: 2025-11-25 15:15:09
 * @LastEditTime: 2025-11-25 15:26:38
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/hooks/useState/core.ts
 * @Description: useState 核心逻辑
 */
import { ElMessage, ElMessageBox } from "element-plus";
import { provide, reactive } from "vue";
import type { pageDataType } from "../../../Table/types";
import {
  buildResponseErrorHandler,
  emitCaughtError,
  emitSuccess,
} from "./callbacks";
import { getAutoParams, mergeOperations } from "./configHelpers";
import { checkRes } from "./checkRes";
import { resolveLogger } from "./logger";
import type {
  ColumnConfigItem,
  FormConfigItem,
  ParamsProvider,
  SearchConfigItem,
  UseStateHandlers,
  UseStateOptions,
} from "./types";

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
  const logger = resolveLogger(customLogger);
  const handlers: UseStateHandlers = requestHandlers || {};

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
      border: true,
      printConfig: {},
      exportConfig: {},
      columnConfig: {
        resizable: true,
      },
      seqConfig: {
        seqMethod({ rowIndex }) {
          return (
            data.params.pageSize * (data.params.pageNum - 1) + rowIndex + 1
          );
        },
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
      ...tableOptions,
    },
    paginationConfig: {
      pageSizes: [10, 15, 20, 30, 50, 100],
      size: "default" as const,
    },
    ...otherData,
  });

  const safeParamsSnapshot = () => ({ ...data.params });

  async function getData(
    api: (params: any) => Promise<any>,
    callbackFn?: (res: any) => void
  ) {
    if (!api) {
      logger.error("缺少 list API 接口配置");
      return;
    }

    data.tableOptions.loading = true;
    const paramsSnapshot: ParamsProvider = safeParamsSnapshot;
    try {
      const res = await api(data.params);
      const ok = checkRes(res, {
        logger,
        onError: buildResponseErrorHandler(handlers, "list", paramsSnapshot),
      });

      if (!ok) {
        data.tableOptions.data = [];
        data.total = 0;
        return;
      }

      callbackFn?.({ res, params: data.params });

      data.tableOptions.data = res.rows || [];
      data.total = res.total || 0;

      if (!res.rows || res.rows.length === 0) {
        logger.info("查询结果为空", paramsSnapshot());
      }

      emitSuccess(handlers, "list", res, paramsSnapshot);
    } catch (error) {
      logger.error("数据请求失败", error);
      ElMessage.error("数据请求失败，请稍后重试");
      data.tableOptions.data = [];
      data.total = 0;
      emitCaughtError(handlers, "list", error, paramsSnapshot);
    } finally {
      data.tableOptions.loading = false;
    }
  }

  async function delData(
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
      let confirmMessage = "确认删除已选中的数据？";
      if (row) {
        confirmMessage = "确认删除该条数据？";
      } else if (data.checkTableData?.length > 0) {
        confirmMessage = `确认删除选中的 ${data.checkTableData.length} 条数据？`;
      } else {
        ElMessage.warning("请选择要删除的数据");
        return;
      }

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
      await getData(getApi);
    } catch (error) {
      if (error === "cancel") {
        return;
      }

      logger.error("删除操作失败", error);
      ElMessage.error("删除失败，请稍后重试");
      const paramsProvider: ParamsProvider = () =>
        params
          ? {
              key,
              payload: Array.isArray(params) ? [...params] : params,
            }
          : { key };
      emitCaughtError(handlers, "delete", error, paramsProvider);
    }
  }

  function selectChangeEvent(selection: any[]) {
    data.checkTableData = selection;
  }

  function resetSearchParams(excludeKeys: string[] = ["pageNum", "pageSize"]) {
    const resetParams: Record<string, any> = { ...data.params };
    Object.keys(resetParams).forEach((key) => {
      if (!excludeKeys.includes(key)) {
        resetParams[key] = "";
      }
    });
    Object.assign(data.params, resetParams);
    data.params.pageNum = 1;
  }

  function autoIntegrateOperations(
    pageTemplateRef: any,
    api?: any,
    permissions?: any
  ) {
    mergeOperations(data, pageTemplateRef, api, permissions);
  }

  async function crudOperation(
    type: "add" | "update",
    api: (params: any) => Promise<any>,
    formData: any
  ) {
    const payloadProvider: ParamsProvider = () => {
      if (formData && typeof formData === "object") {
        return { ...formData } as Record<string, any>;
      }
      if (formData !== undefined && formData !== null) {
        return { payload: formData } as Record<string, any>;
      }
      return undefined;
    };

    if (!api) {
      ElMessage.error("缺少对应的 API 接口配置");
      logger.error(`${type === "add" ? "新增" : "更新"}操作缺少 API 配置`);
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

      ElMessage.success(type === "add" ? "新增成功" : "更新成功");
      emitSuccess(handlers, type, res, payloadProvider);
      return true;
    } catch (error) {
      logger.error(`${type === "add" ? "新增" : "更新"}操作失败`, error);
      ElMessage.error(`${type === "add" ? "新增" : "更新"}失败，请稍后重试`);
      emitCaughtError(handlers, type, error, payloadProvider);
      return false;
    }
  }

  Object.assign(data, {
    getData,
    delData,
    resetSearchParams,
    crudOperation,
    selectChangeEvent,
  });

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
