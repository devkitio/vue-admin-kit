/*
 * @Date: 2025-10-15 10:09:38
 * @LastEditTime: 2025-11-07 00:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/hooks/useState.ts
 * @Description: 页面配置相关的 Hook
 */
import { ElMessage, ElMessageBox } from "element-plus";
import { provide, reactive } from "vue";
import type {
  SearchConfigItem,
  PermissionConfig,
  ColumnConfigItem,
  FormConfigItem,
} from "../types/index";
import { getAllComponentTypes } from "../utils/componentMap";
import { checkPagePermi } from "../../shared/utils/permission";
import { pageDataType, OperateColumn } from "../../Table/types";

/**
 * 配置选项
 * - labelWidth：每一项的标题宽度
 * - drawerWidth：抽屉宽度
 * - detailDrawerWidth：详情抽屉宽度
 * - labelPosition：标签位置（left/right/top）
 * - addTitle：新增标题
 * - gutter：栅格间距（搜索特殊处理）
 * - direction：表单布局方向（horizontal/vertical）默认 horizontal
 * - columns: 当表单方向为竖向时，指定每行显示的列数，默认1
 * - editTitle：编辑标题
 */
export interface ConfigOptions {
  labelWidth?: string | number;
  drawerWidth?: string | number;
  detailDrawerWidth?: string | number;
  labelPosition?: "left" | "right" | "top";
  addTitle?: string;
  gutter?: number;
  direction?: "horizontal" | "vertical";
  columns?: number;
  editTitle?: string;
}

/**
 * 定义搜索配置（重载：展开 options 字段）
 * @param config 搜索项配置数组
 * @param options 可选项：
 * - labelWidth：每一项的标题宽度
 * - drawerWidth：抽屉宽度
 * - detailDrawerWidth：详情抽屉宽度
 * - labelPosition：标签位置（left/right/top）
 * - addTitle：新增标题
 * - gutter：栅格间距（搜索特殊处理）
 */
export function defineSearchConfig(
  config: SearchConfigItem[],
  options?: {
    labelWidth?: string | number;
    drawerWidth?: string | number;
    detailDrawerWidth?: string | number;
    labelPosition?: "left" | "right" | "top";
    addTitle?: string;
    gutter?: number;
  }
): { config: SearchConfigItem[]; options: ConfigOptions };
export function defineSearchConfig(
  config: SearchConfigItem[],
  options?: ConfigOptions
) {
  if (process.env.NODE_ENV === "development") {
    config.forEach((item, index) => {
      const validTypes = getAllComponentTypes();
      if (!validTypes.includes(item.type)) {
        console.error(
          `搜索配置第${index + 1}项的type "${
            item.type
          }" 无效，支持的类型: ${validTypes.join(", ")}`
        );
      }
    });
  }

  return {
    config,
    options: options || {},
  };
}

/**
 * 定义表单配置
 * @param config 表单项配置数组
 * @param options 可选项：
 * - labelWidth：每一项的标题宽度
 * - drawerWidth：抽屉宽度
 * - detailDrawerWidth：详情抽屉宽度
 * - labelPosition：标签位置（left/right/top）
 * - addTitle：新增标题
 * - gutter：栅格间距（搜索特殊处理）
 * - direction：表单布局方向（horizontal/vertical）默认 horizontal
 * - columns: 当表单方向为竖向时，指定每行显示的列数，默认1
 * - editTitle：编辑标题
 */
// export function defineFormConfig(config: FormConfigItem[], options?: ConfigOptions): { config: FormConfigItem[]; options: ConfigOptions };
export function defineFormConfig(
  config: FormConfigItem[],
  options?: ConfigOptions
) {
  if (process.env.NODE_ENV === "development") {
    config.forEach((item, index) => {
      const validTypes = getAllComponentTypes();
      if (!validTypes.includes(item.type)) {
        console.error(
          `表单配置第${index + 1}项的type "${
            item.type
          }" 无效，支持的类型: ${validTypes.join(
            ", "
          )}，表单数据：${JSON.stringify(item)}`
        );
      }
    });
  }

  // 返回配置和选项的组合对象
  return {
    config,
    options: options || {},
  };
}

export function defineColumnsConfig(config: ColumnConfigItem[]) {
  return config;
}

export function defineOptionsColumns(options: OperateColumn[]) {
  return options;
}

export function defineApiConfig<
  T extends {
    list: (...args: any[]) => Promise<any>;
    add?: (...args: any[]) => Promise<any>;
    update?: (...args: any[]) => Promise<any>;
    delete?: (...args: any[]) => Promise<any>;
    detail?: (...args: any[]) => Promise<any>;
    get?: (...args: any[]) => Promise<any>;
    [key: string]: ((...args: any[]) => Promise<any>) | undefined;
  }
>(config: T) {
  // 运行时校验 list 接口必填
  if (process.env.NODE_ENV === "development") {
    if (!config.list) {
      console.error("API配置错误：list 接口是必填的");
    }
    if (typeof config.list !== "function") {
      console.error("API配置错误：list 必须是一个函数");
    }
  }
  return config;
}

export function definePermissions<T extends PermissionConfig>(
  config: T
): PermissionConfig {
  // 运行时校验（开发环境）
  if (process.env.NODE_ENV === "development") {
    // const standardKeys = ['add', 'edit', 'delete', 'detail', 'batchDelete', 'export', 'import', 'template'];

    // 权限码格式校验：应该是 xxx:xxx:xxx 格式，允许 *:*:* 作为全部可见
    const permissionPattern =
      /^([a-zA-Z0-9_-]+|\*):[a-zA-Z0-9_*-]+:[a-zA-Z0-9_*-]+$/;

    Object.entries(config).forEach(([key, value]) => {
      if (value && !Array.isArray(value)) {
        console.error(`权限配置错误：${key} 的值必须是字符串数组`);
      }
      if (value && Array.isArray(value)) {
        value.forEach((permission, index) => {
          if (typeof permission !== "string") {
            console.error(`权限配置错误：${key}[${index}] 必须是字符串`);
          } else if (!permissionPattern.test(permission)) {
            console.warn(
              `权限码格式建议：${permission} 建议使用 "模块:资源:操作" 格式，如 "system:user:add"`
            );
          }
        });
      }
      // if (!standardKeys.includes(key)) {
      //   console.warn(`权限配置提示：${key} 不是标准权限字段，确保在业务逻辑中正确使用`);
      // }
    });
  }

  return config;
}

function checkRes(res: { code: number; msg?: string }) {
  if (res.code !== 200) {
    ElMessage.error(res.msg);
    return false;
  }
  return true;
}

// 页面状态管理（支持按需传参，未提供的配置将使用安全默认值）
export function useState({
  params = {},
  // 允许不传，内部使用空对象兜底，避免 ...undefined 造成运行时报错
  tableOptions = {},
  // 以下配置均为可选：
  // - searchConfig：搜索配置（数组或 { config, options }）
  // - formConfig：表单配置（数组或 { config, options }）
  // - columnsConfig：列配置
  // 不传时保持为 undefined，由使用方自行判空处理
  searchConfig,
  formConfig,
  columnsConfig,
  provideName = "pageData",
  ...otherData
}: {
  params?: Record<string, any>;
  tableOptions?: any;
  searchConfig?: any;
  formConfig?: any;
  columnsConfig?: any;
  provideName?: string;
  [x: string]: any;
}) {
  // 从 searchConfig 自动提取参数字段和默认值
  const autoParams = {};
  if (searchConfig) {
    const actualSearchConfig = Array.isArray(searchConfig)
      ? searchConfig
      : searchConfig.config;
    if (actualSearchConfig?.length) {
      actualSearchConfig.forEach((item) => {
        autoParams[item.prop] =
          item.defaultValue !== undefined ? item.defaultValue : null;
      });
    }
  }
  const data: pageDataType = reactive({
    params: {
      pageNum: 1,
      pageSize: 15,
      ...autoParams, // 自动提取的搜索参数
      ...params, // 手动传入的参数会覆盖自动提取的参数
    },
    total: 0,
    checkTableData: [], //已选中的表格数据
    showSearch: true, //是否显示搜索栏
    searchConfig, //搜索配置
    formConfig, //表单配置
    columnsConfig, //列配置
    // 表格的默认配置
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
        print: true, //打印
        zoom: true,
        // export: true, //导出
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
      data: [], //table数据
      ...tableOptions,
    },
    // 分页配置
    paginationConfig: {
      pageSizes: [10, 15, 20, 30, 50, 100],
      size: "default" as const,
    },
    ...otherData,
  });

  // 请求数据函数
  async function getData(
    api: (params: any) => Promise<any>,
    callbackFn?: (res: any) => void
  ) {
    if (!api) {
      console.error("缺少list API接口配置");
      return;
    }

    data.tableOptions.loading = true;
    try {
      const res = await api(data.params);

      if (checkRes(res)) {
        if (callbackFn && typeof callbackFn === "function") {
          callbackFn({ res, params: data.params });
        }

        data.tableOptions.data = res.rows || [];
        data.total = res.total || 0;

        if (!res.rows || res.rows.length === 0) {
          console.info("查询结果为空");
        }
      }
    } catch (error) {
      console.error("数据请求失败:", error);
      // 设置空数据避免界面异常
      data.tableOptions.data = [];
      data.total = 0;
    }
    data.tableOptions.loading = false;
  }

  // 删除数据函数
  async function delData(
    delApi: (params: any) => Promise<any>,
    getApi: (params: any) => Promise<any>,
    row?: Record<string, any>,
    key: string = "id"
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

      let params = null;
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

  // 全选/选择
  function selectChangeEvent(selection: any[]) {
    data.checkTableData = selection;
  }

  // 搜索重置参数（保留分页信息）
  function resetSearchParams(excludeKeys: string[] = ["pageNum", "pageSize"]) {
    const resetParams: Record<string, any> = { ...data.params };
    Object.keys(resetParams).forEach((key) => {
      if (!excludeKeys.includes(key)) {
        resetParams[key] = "";
      }
    });
    Object.assign(data.params, resetParams);
    data.params.pageNum = 1; // 搜索重置到第一页
  }

  // 自动集成表格操作按钮
  function autoIntegrateOperations(
    pageTemplateRef: any,
    api?: any,
    permissions?: any
  ) {
    Object.assign(data, {
      api,
      permissions,
    });

    if (!data.tableOptions.operateColumns) {
      data.tableOptions.operateColumns = [];
    }

    if (!data.tableOptions.tableOperationConfig) {
      data.tableOptions.tableOperationConfig = [];
    }

    // 自定义表格按钮的标题不能和自动添加的重复
    const existingTitles = data.tableOptions.operateColumns.map(
      (col: any) => col.title
    );

    if (
      api?.detail &&
      !existingTitles.includes("查看") &&
      permissions?.detail &&
      checkPagePermi(permissions?.detail)
    ) {
      data.tableOptions.operateColumns.unshift({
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
      data.tableOptions.operateColumns.push({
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
      data.tableOptions.operateColumns.push({
        type: "danger",
        title: "删除",
        size: "small",
        link: true,
        hasPermi: permissions?.delete,
        onClick: (row: any) => pageTemplateRef.value?.handleDelete([row]),
      });
    }

    // 自动添加表格顶部操作按钮（带权限控制）
    const existingOperationTitles = data.tableOptions.tableOperationConfig.map(
      (col: any) => col.title
    );

    if (
      api?.add &&
      !existingOperationTitles.includes("新增") &&
      checkPagePermi(permissions?.add)
    ) {
      data.tableOptions.tableOperationConfig.unshift({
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
      data.tableOptions.tableOperationConfig.push({
        type: "danger",
        title: "批量删除",
        icon: "Delete",
        hasPermi: permissions?.batchDelete || permissions?.delete,
        disabled: () => data.checkTableData?.length === 0,
        onClick: () => {
          const ids = data.checkTableData.map((item) => item.id);
          pageTemplateRef.value?.handleDelete(ids);
        },
      });
    }
  }

  // 统一的 CRUD 操作函数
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

  // 为 data 添加方法，直接修改原对象
  Object.assign(data, {
    getData,
    delData,
    resetSearchParams,
    crudOperation,
    selectChangeEvent,
  });

  // 提供 pageData 给子组件使用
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
