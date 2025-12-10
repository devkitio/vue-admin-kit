/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/usePage/index.ts
 * @Description: usePage Hook 统一导出
 */

/**
 * usePage 模块
 *
 * @description 提供页面级状态管理和配置定义工具，包括：
 * - 配置定义函数（defineSearchConfig、defineFormConfig、defineColumnsConfig）
 * - API 配置函数（defineApiConfig、definePermissions）
 * - 状态管理 Hook（useState）
 *
 * @module shared/hooks/usePage
 */

/** 配置定义函数 */
export * from "./config";

/** API 配置函数 */
export * from "./api";

/** 状态管理 Hook */
export { useState } from "./state";
