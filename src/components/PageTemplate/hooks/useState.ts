/**
 * @file useState Hook 导出入口
 * @description 页面状态管理 Hook，用于配置 CRUD 页面的各项参数
 *
 * 本模块导出：
 * 1. useState - 核心状态管理 Hook
 * 2. defineXxxConfig - 配置定义辅助函数（提供类型提示）
 * 3. 相关类型定义
 *
 * @example
 * import { useState, defineSearchConfig, defineFormConfig } from 'vue-admin-kit';
 *
 * useState({
 *   api: { list, add, edit, delete, detail },
 *   searchConfig: defineSearchConfig([...]),
 *   formConfig: defineFormConfig([...]),
 *   columnsConfig: [...],
 *   tableOptions: { ... }
 * });
 */

/**
 * useState Hook
 * @description 页面状态管理的核心 Hook，用于配置 CRUD 页面的各项参数
 * 会将配置注入到 PageTemplate 组件中使用
 */
export { useState } from "./useState/core";

/**
 * 配置定义辅助函数
 * @description 提供类型安全的配置定义，带有完整的 TypeScript 类型提示
 *
 * - defineSearchConfig: 定义搜索表单配置
 * - defineFormConfig: 定义表单配置
 * - defineColumnsConfig: 定义表格列配置
 * - defineOptionsColumns: 定义操作列配置
 * - defineApiConfig: 定义 API 接口配置
 * - definePermissions: 定义权限配置
 */
export {
  defineSearchConfig,
  defineFormConfig,
  defineColumnsConfig,
  defineOptionsColumns,
  defineApiConfig,
  definePermissions,
} from "./useState/configHelpers";

/**
 * 类型导出
 * @description 导出 useState 相关的所有类型定义
 */
export type {
  /** 配置选项类型 */
  ConfigOptions,
  /** useState 选项类型 */
  UseStateOptions,
  /** useState 处理器类型 */
  UseStateHandlers,
  /** useState 日志器类型 */
  UseStateLogger,
  /** useState 错误上下文类型 */
  UseStateErrorContext,
  /** useState 成功上下文类型 */
  UseStateSuccessContext,
} from "@/types";

export type {
  /** 列配置项类型 */
  ColumnConfigItem,
  /** 表单配置项类型 */
  FormConfigItem,
  /** 权限配置类型 */
  PermissionConfig,
  /** 搜索配置项类型 */
  SearchConfigItem,
} from "@/types";
