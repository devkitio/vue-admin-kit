/**
 * @file useState Hook 类型定义
 * @description 定义 useState Hook 使用的所有类型
 * @module types/useState
 */

import type { Logger, ConfigOptions, OperateColumn } from "./base";
import type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
  PermissionConfig,
} from "./component";

// 重导出
export type { Logger, ConfigOptions, OperateColumn };
export type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
  PermissionConfig,
};

/** useState 日志器类型别名 */
export type UseStateLogger = Logger;

// ============================================================
// 回调上下文类型
// ============================================================

/** 操作类型 */
export type ActionType = "list" | "delete" | "add" | "update";

/** 错误回调上下文 */
export interface UseStateErrorContext {
  action: ActionType;
  params?: Record<string, any>;
  error?: unknown;
  response?: any;
  message?: string;
}

/** 成功回调上下文 */
export interface UseStateSuccessContext {
  action: ActionType;
  params?: Record<string, any>;
  response: any;
}

/** 请求处理器 */
export interface UseStateHandlers {
  onError?: (context: UseStateErrorContext) => void;
  onSuccess?: (context: UseStateSuccessContext) => void;
}

// ============================================================
// 配置包装类型
// ============================================================

/** 包装后的配置类型 */
export interface WrappedConfig<TConfig> {
  config: TConfig;
  options: ConfigOptions;
}

/** 可能是包装的配置类型 */
export type MaybeConfig<TConfig> = TConfig | WrappedConfig<TConfig>;

/** 参数提供器类型 */
export type ParamsProvider = () => Record<string, any> | undefined;

// ============================================================
// useState 选项类型
// ============================================================

/** useState 配置选项 */
export interface UseStateOptions<
  TSearch extends SearchConfigItem[] = SearchConfigItem[],
  TForm extends FormConfigItem[] = FormConfigItem[],
  TColumns extends ColumnConfigItem[] = ColumnConfigItem[]
> {
  params?: Record<string, any>;
  tableOptions?: Record<string, any>;
  searchConfig?: MaybeConfig<TSearch>;
  formConfig?: MaybeConfig<TForm>;
  columnsConfig?: TColumns;
  provideName?: string;
  requestHandlers?: UseStateHandlers;
  logger?: UseStateLogger;
  [x: string]: any;
}

// ============================================================
// 响应检查类型
// ============================================================

/** 响应检查选项 */
export interface CheckResOptions {
  logger: Logger;
  onError?: (context: { message: string; response: any }) => void;
}
