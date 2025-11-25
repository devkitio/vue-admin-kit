import type {
  SearchConfigItem,
  PermissionConfig,
  ColumnConfigItem,
  FormConfigItem,
} from "../../types/index";
import type { OperateColumn } from "../../../Table/types";

export type Logger = {
  info?: (message: string, payload?: unknown) => void;
  warn?: (message: string, payload?: unknown) => void;
  error?: (message: string, payload?: unknown) => void;
};

export type UseStateLogger = Logger;

export interface UseStateErrorContext {
  action: "list" | "delete" | "add" | "update";
  params?: Record<string, any>;
  error?: unknown;
  response?: any;
  message?: string;
}

export interface UseStateSuccessContext {
  action: "list" | "delete" | "add" | "update";
  params?: Record<string, any>;
  response: any;
}

export interface UseStateHandlers {
  onError?: (context: UseStateErrorContext) => void;
  onSuccess?: (context: UseStateSuccessContext) => void;
}

export interface CheckResOptions {
  logger: Required<Logger>;
  onError?: (context: { message: string; response: any }) => void;
}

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

type WrappedConfig<TConfig> = {
  config: TConfig;
  options: ConfigOptions;
};

type MaybeConfig<TConfig> = TConfig | WrappedConfig<TConfig>;

export type ParamsProvider = () => Record<string, any> | undefined;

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

export type {
  PermissionConfig,
  SearchConfigItem,
  ColumnConfigItem,
  FormConfigItem,
  OperateColumn,
  WrappedConfig,
  MaybeConfig,
};
