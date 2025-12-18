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

/**
 * useState 日志器类型别名
 * @description Logger 类型的别名
 */
export type UseStateLogger = Logger;

// ============================================================
// 回调上下文类型
// ============================================================

/**
 * 操作类型
 * @description CRUD 操作类型枚举
 */
export type ActionType = "list" | "delete" | "add" | "update";

/**
 * 错误回调上下文
 * @description 请求失败时的上下文信息
 *
 * @example
 * ```ts
 * const onError = (context: UseStateErrorContext) => {
 *   console.error(`${context.action} 操作失败:`, context.message)
 *   if (context.action === 'delete') {
 *     ElMessage.error('删除失败，请重试')
 *   }
 * }
 * ```
 */
export interface UseStateErrorContext {
  action: ActionType; // 操作类型
  params?: Record<string, any>; // 请求参数
  error?: unknown; // 错误对象
  response?: any; // 响应数据
  message?: string; // 错误消息
}

/**
 * 成功回调上下文
 * @description 请求成功时的上下文信息
 *
 * @example
 * ```ts
 * const onSuccess = (context: UseStateSuccessContext) => {
 *   if (context.action === 'add') {
 *     ElMessage.success('新增成功')
 *   }
 * }
 * ```
 */
export interface UseStateSuccessContext {
  action: ActionType; // 操作类型
  params?: Record<string, any>; // 请求参数
  response: any; // 响应数据
}

/**
 * 请求处理器
 * @description 请求成功/失败的回调处理器
 *
 * @example
 * ```ts
 * const handlers: UseStateHandlers = {
 *   onError: (ctx) => console.error(ctx.message),
 *   onSuccess: (ctx) => console.log(`${ctx.action} 成功`)
 * }
 * ```
 */
export interface UseStateHandlers {
  onError?: (context: UseStateErrorContext) => void; // 错误回调
  onSuccess?: (context: UseStateSuccessContext) => void; // 成功回调
}

// ============================================================
// 配置包装类型
// ============================================================

/**
 * 包装后的配置类型
 * @description 带有 options 的配置包装结构
 * @template TConfig - 配置类型
 *
 * @example
 * ```ts
 * const wrappedConfig: WrappedConfig<FormConfigItem[]> = {
 *   config: [
 *     { type: 'input', prop: 'name', label: '名称' }
 *   ],
 *   options: { labelWidth: '120px' }
 * }
 * ```
 */
export interface WrappedConfig<TConfig> {
  config: TConfig; // 配置数组
  options: ConfigOptions; // 配置选项
}

/**
 * 可能是包装的配置类型
 * @description 配置可以是数组或包装后的对象
 * @template TConfig - 配置类型
 */
export type MaybeConfig<TConfig> = TConfig | WrappedConfig<TConfig>;

/**
 * 参数提供器类型
 * @description 动态获取参数的函数类型
 */
export type ParamsProvider = () => Record<string, any> | undefined;

// ============================================================
// useState 选项类型
// ============================================================

/**
 * useState 配置选项
 * @description useState Hook 的初始化参数
 * @template TEntity - 实体类型
 * @template TSearchParams - 搜索参数类型
 * @template TSearch - 搜索配置类型
 * @template TForm - 表单配置类型
 * @template TColumns - 列配置类型
 *
 * @example
 * ```ts
 * const options: UseStateOptions = {
 *   params: { status: '1' },
 *   searchConfig: defineSearchConfig([...]),
 *   formConfig: defineFormConfig([...]),
 *   columnsConfig: defineColumnsConfig([...]),
 *   requestHandlers: {
 *     onError: (ctx) => ElMessage.error(ctx.message),
 *     onSuccess: (ctx) => ElMessage.success('操作成功')
 *   }
 * }
 * ```
 */
export interface UseStateOptions<
  TEntity = any,
  TSearchParams = any,
  TSearch extends SearchConfigItem[] = SearchConfigItem[],
  TForm extends FormConfigItem[] = FormConfigItem[],
  TColumns extends ColumnConfigItem[] = ColumnConfigItem[]
> {
  params?: Partial<TSearchParams>; // 初始查询参数
  tableOptions?: Record<string, any>; // 表格配置
  searchConfig?: MaybeConfig<TSearch>; // 搜索配置
  formConfig?: MaybeConfig<TForm>; // 表单配置
  columnsConfig?: TColumns; // 列配置
  provideName?: string; // provide 名称
  requestHandlers?: UseStateHandlers; // 请求处理器
  logger?: UseStateLogger; // 日志器
  transformParams?: (params: TSearchParams) => any; // 参数转换钩子，在发送请求前对参数进行转换（例如分页字段映射）
  transformResponse?: (response: any) => { rows: TEntity[]; total: number }; // 响应转换钩子，自定义响应数据提取逻辑
  [x: string]: any; // 其他扩展属性
}

// ============================================================
// 响应检查类型
// ============================================================

/**
 * 响应检查选项
 * @description 检查 API 响应的配置选项
 *
 * @example
 * ```ts
 * const options: CheckResOptions = {
 *   logger: console,
 *   onError: ({ message }) => ElMessage.error(message),
 *   validator: (data) => data.code === 200
 * }
 * ```
 */
export interface CheckResOptions {
  logger: Logger; // 日志器
  onError?: (context: { message: string; response: any }) => void; // 错误回调
  validator?: (data: any) => boolean | void; // 数据校验函数，返回 false 或抛出错误均视为校验失败
}
