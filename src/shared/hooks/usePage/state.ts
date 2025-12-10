/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/usePage/state.ts
 * @Description: 页面状态管理 Hook
 */
import { provide, reactive } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { checkPagePermi } from "@/shared/utils/permission";
import type { pageDataType } from "@/Table/types";

/**
 * 检查响应结果
 * @internal
 */
function checkRes(res: { code: number; msg?: string }) {
  if (res.code !== 200) {
    ElMessage.error(res.msg);
    return false;
  }
  return true;
}

/**
 * useState 配置选项
 */
type UsePageStateOptions = {
  params?: Record<string, any>;
  tableOptions?: any;
  searchConfig?: any;
  formConfig?: any;
  columnsConfig?: any;
  provideName?: string;
  [x: string]: any;
};

/**
 * 页面状态管理 Hook
 *
 * @description 创建页面级响应式状态，提供数据查询、删除、CRUD 等操作方法。
 * 自动通过 provide 注入状态，供子组件使用
 *
 * @param options - 配置选项
 * @param options.params - 初始查询参数
 * @param options.tableOptions - 表格配置
 * @param options.searchConfig - 搜索配置
 * @param options.formConfig - 表单配置
 * @param options.columnsConfig - 列配置
 * @param options.provideName - provide 的 key，默认 'pageData'
 * @returns 返回状态和操作方法
 *
 * @example
 * ```ts
 * const { data, getData, autoIntegrateOperations } = useState({
 *   params: { status: '0' },
 *   searchConfig,
 *   formConfig,
 *   columnsConfig,
 *   tableOptions: {
 *     operateColumns: [],
 *     tableOperationConfig: []
 *   }
 * });
 *
 * // 自动集成 CRUD 操作
 * autoIntegrateOperations(pageTemplateRef, api, permissions);
 *
 * // 加载数据
 * onMounted(() => getData(api.list));
 * ```
 */
export function useState({
  params = {},
  tableOptions = {},
  searchConfig,
  formConfig,
  columnsConfig,
  provideName = "pageData",
  ...otherData
}: UsePageStateOptions) {
  const autoParams = {} as Record<string, any>;
  if (searchConfig) {
    const actualSearchConfig = Array.isArray(searchConfig)
      ? searchConfig
      : searchConfig.config;
    if (actualSearchConfig?.length) {
      actualSearchConfig.forEach(
        (item: { prop: string; defaultValue?: any }) => {
          autoParams[item.prop] =
            item.defaultValue !== undefined ? item.defaultValue : null;
        }
      );
    }
  }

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
        seqMethod({ rowIndex }: { rowIndex: number }) {
          const params = data.params!;
          return params.pageSize * (params.pageNum - 1) + rowIndex + 1;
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

  async function getData(
    api: (params: any) => Promise<any>,
    callbackFn?: (res: any) => void
  ) {
    if (!api) {
      console.error("缺少list API接口配置");
      return;
    }

    data.tableOptions!.loading = true;
    try {
      const res = await api(data.params);

      if (checkRes(res)) {
        if (callbackFn && typeof callbackFn === "function") {
          callbackFn({ res, params: data.params });
        }

        data.tableOptions!.data = res.rows || [];
        data.total = res.total || 0;

        if (!res.rows || res.rows.length === 0) {
          console.info("查询结果为空");
        }
      }
    } catch (error) {
      console.error("数据请求失败:", error);
      data.tableOptions!.data = [];
      data.total = 0;
    }
    data.tableOptions!.loading = false;
  }

  async function delData(
    delApi: (params: any) => Promise<any>,
    getApi: (params: any) => Promise<any>,
    row?: Record<string, any>,
    key = "id"
  ) {
    if (!delApi) {
      ElMessage.error("缺少删除API接口配置");
      return;
    }

    if (!getApi) {
      ElMessage.error("缺少查询API接口配置");
      return;
    }

    try {
      let confirmMessage = "确认删除已选中的数据？";
      if (row) {
        confirmMessage = "确认删除该条数据？";
      } else if ((data.checkTableData?.length ?? 0) > 0) {
        confirmMessage = `确认删除选中的 ${
          data.checkTableData!.length
        } 条数据？`;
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

      let params = null as any;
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
        params = data
          .checkTableData!.map((item: any) => {
            const value = item[key];
            if (!value) {
              console.warn(`数据项缺少字段：${key}`, item);
            }
            return value;
          })
          .filter(Boolean);

        if (params.length === 0) {
          ElMessage.error("所选数据格式不正确，无法删除");
          return;
        }
      }

      const res = await delApi(params);
      const dataResult = checkRes(res);
      if (dataResult) {
        const count = Array.isArray(params) ? params.length : 1;
        ElMessage.success(`成功删除 ${count} 条数据`);
        await getData(getApi);
      }
    } catch (error) {
      if (error === "cancel") {
        return;
      }

      console.error("删除操作失败:", error);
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
    Object.assign(data.params!, resetParams);
    data.params!.pageNum = 1;
  }

  function autoIntegrateOperations(
    pageTemplateRef: any,
    api?: any,
    permissions?: any
  ) {
    Object.assign(data, {
      api,
      permissions,
    });

    if (!data.tableOptions!.operateColumns) {
      data.tableOptions!.operateColumns = [];
    }

    if (!data.tableOptions!.tableOperationConfig) {
      data.tableOptions!.tableOperationConfig = [];
    }

    const existingTitles = data.tableOptions!.operateColumns.map(
      (col: any) => col.title
    );

    if (
      api?.detail &&
      !existingTitles.includes("查看") &&
      permissions?.detail &&
      checkPagePermi(permissions?.detail)
    ) {
      data.tableOptions!.operateColumns.unshift({
        type: "info",
        title: "查看",
        size: "small",
        link: true,
        hasPermi: permissions?.detail,
        onClick: (row: any) => pageTemplateRef.value?.handleDetail(row),
      });
    }

    if (
      api?.update &&
      !existingTitles.includes("编辑") &&
      permissions?.edit &&
      checkPagePermi(permissions?.edit)
    ) {
      data.tableOptions!.operateColumns.push({
        type: "primary",
        title: "编辑",
        size: "small",
        link: true,
        hasPermi: permissions?.edit,
        onClick: (row: any) => pageTemplateRef.value?.handleEdit(row),
      });
    }

    if (
      api?.delete &&
      !existingTitles.includes("删除") &&
      permissions?.delete &&
      checkPagePermi(permissions?.delete)
    ) {
      data.tableOptions!.operateColumns.push({
        type: "danger",
        title: "删除",
        size: "small",
        link: true,
        hasPermi: permissions?.delete,
        onClick: (row: any) => pageTemplateRef.value?.handleDelete([row]),
      });
    }

    const existingOperationTitles = data.tableOptions!.tableOperationConfig.map(
      (col: any) => col.title
    );

    if (
      api?.add &&
      !existingOperationTitles.includes("新增") &&
      checkPagePermi(permissions?.add)
    ) {
      data.tableOptions!.tableOperationConfig.unshift({
        type: "primary",
        title: "新增",
        icon: "Plus",
        hasPermi: permissions?.add,
        onClick: () => pageTemplateRef.value?.handleAdd(),
      });
    }

    if (
      api?.delete &&
      !existingOperationTitles.includes("批量删除") &&
      checkPagePermi(permissions?.batchDelete || permissions?.delete)
    ) {
      data.tableOptions!.tableOperationConfig.push({
        type: "danger",
        title: "批量删除",
        icon: "Delete",
        hasPermi: permissions?.batchDelete || permissions?.delete,
        disabled: () => (data.checkTableData?.length ?? 0) === 0,
        onClick: () => {
          const ids = data.checkTableData!.map((item: any) => item.id);
          pageTemplateRef.value?.handleDelete(ids);
        },
      });
    }
  }

  async function crudOperation(
    type: "add" | "update",
    api: (params: any) => Promise<any>,
    formData: any
  ) {
    try {
      const res = await api(formData);
      if (checkRes(res)) {
        ElMessage.success(type === "add" ? "新增成功" : "更新成功");
        return true;
      }
      return false;
    } catch (error) {
      console.error(`${type === "add" ? "新增" : "更新"}操作失败:`, error);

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
