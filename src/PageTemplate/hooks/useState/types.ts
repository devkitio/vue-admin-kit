/**
 * @file useState 类型定义
 * @description 定义 useState Hook 使用的所有类型
 *
 * 包含：
 * - Logger: 日志器类型
 * - UseStateHandlers: 请求处理器类型
 * - ConfigOptions: 配置选项类型
 * - UseStateOptions: useState 参数类型
 */

import type {
  SearchConfigItem,
  PermissionConfig,
  ColumnConfigItem,
  FormConfigItem,
} from "../../types/index";
import type { OperateColumn } from "../../../Table/types";

// ============================================================
// 日志相关类型
// ============================================================

/**
 * 日志器类型
 * @description 定义日志输出方法
 */
export type Logger = {
  info?: (message: string, payload?: unknown) => void;
  warn?: (message: string, payload?: unknown) => void;
  error?: (message: string, payload?: unknown) => void;
};

/** useState 日志器类型别名 */
export type UseStateLogger = Logger;

// ============================================================
// 回调上下文类型
// ============================================================

/**
 * 错误回调上下文
 * @description 请求失败时传递给 onError 回调的上下文信息
 */
export interface UseStateErrorContext {
  /** 操作类型 */
  action: "list" | "delete" | "add" | "update";
  /** 请求参数 */
  params?: Record<string, any>;
  /** 错误对象 */
  error?: unknown;
  /** 响应数据 */
  response?: any;
  /** 错误消息 */
  message?: string;
}

/**
 * 成功回调上下文
 * @description 请求成功时传递给 onSuccess 回调的上下文信息
 */
export interface UseStateSuccessContext {
  /** 操作类型 */
  action: "list" | "delete" | "add" | "update";
  /** 请求参数 */
  params?: Record<string, any>;
  /** 响应数据 */
  response: any;
}

/**
 * 请求处理器
 * @description 定义请求成功/失败的回调函数
 */
export interface UseStateHandlers {
  /** 错误处理回调 */
  onError?: (context: UseStateErrorContext) => void;
  /** 成功处理回调 */
  onSuccess?: (context: UseStateSuccessContext) => void;
}

/**
 * 响应检查选项
 * @description checkRes 函数的配置选项
 * @internal
 */
export interface CheckResOptions {
  /** 日志器 */
  logger: Required<Logger>;
  /** 错误回调 */
  onError?: (context: { message: string; response: any }) => void;
}

// ============================================================
// 配置选项类型
// ============================================================

/**
 * 配置选项
 * @description 表单/搜索配置的通用选项
 */
/**
 * 配置选项
 * @description 表单/搜索配置的通用选项
 */
export interface ConfigOptions {
  /** 标签宽度 */
  labelWidth?: string | number;
  /** 抽屉宽度（表单） */
  drawerWidth?: string | number;
  /** 抽屉宽度（详情） */
  detailDrawerWidth?: string | number;
  /** 标签位置 */
  labelPosition?: "left" | "right" | "top";
  /** 新增弹窗标题 */
  addTitle?: string;
  /** 表单项间距 */
  gutter?: number;
  /** 布局方向 */
  direction?: "horizontal" | "vertical";
  /** 列数 */
  columns?: number;
  /** 编辑弹窗标题（支持变量替换，如 '编辑【name】'） */
  editTitle?: string;
}

// ============================================================
// 包装类型
// ============================================================

/**
 * 包装后的配置类型
 * @description 配置数组 + 配置选项的组合
 */
type WrappedConfig<TConfig> = {
  /** 配置数组 */
  config: TConfig;
  /** 配置选项 */
  options: ConfigOptions;
};

/**
 * 可能是包装的配置类型
 * @description 支持直接传数组或包装对象
 */
type MaybeConfig<TConfig> = TConfig | WrappedConfig<TConfig>;

/**
 * 参数提供器类型
 * @description 用于延迟获取参数的函数类型
 * @internal
 */
export type ParamsProvider = () => Record<string, any> | undefined;

// ============================================================
// useState 选项类型
// ============================================================

/**
 * useState 配置选项
 * @description useState Hook 的完整参数类型
 *
 * @template TSearch - 搜索配置类型
 * @template TForm - 表单配置类型
 * @template TColumns - 列配置类型
 */
export interface UseStateOptions<
  TSearch extends SearchConfigItem[] = SearchConfigItem[],
  TForm extends FormConfigItem[] = FormConfigItem[],
  TColumns extends ColumnConfigItem[] = ColumnConfigItem[]
> {
  /** 初始查询参数 */
  params?: Record<string, any>;
  /** 表格配置选项 */
  tableOptions?: Record<string, any>;
  /** 搜索配置（数组或包装对象） */
  searchConfig?: MaybeConfig<TSearch>;
  /** 表单配置（数组或包装对象） */
  formConfig?: MaybeConfig<TForm>;
  /** 列配置 */
  columnsConfig?: TColumns;
  /** provide 注入名称，默认 'pageData' */
  provideName?: string;
  /** 请求处理器（成功/失败回调） */
  requestHandlers?: UseStateHandlers;
  /** 自定义日志器 */
  logger?: UseStateLogger;
  /** 其他扩展属性 */
  [x: string]: any;
}

// ============================================================
// 类型导出
// ============================================================

export type {
  PermissionConfig,
  SearchConfigItem,
  ColumnConfigItem,
  FormConfigItem,
  OperateColumn,
  WrappedConfig,
  MaybeConfig,
};
