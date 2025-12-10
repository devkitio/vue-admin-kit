/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/store/modules/app.ts
 * @Description: 应用配置 Store 模块
 */
import { useAppConfig } from "@/shared/hooks/useAppConfig";

/**
 * 应用配置 Store Hook
 *
 * @description 兼容业务端的应用配置 Store，提供表格布局管理等功能。
 * 实际实现委托给 useAppConfig Hook
 *
 * @returns 返回应用配置状态和方法
 *
 * @example
 * ```ts
 * const appStore = useAppStore();
 *
 * // 设置表格高度
 * await appStore.setTableHeight();
 *
 * // 设置表格宽度
 * await appStore.setTableWidth();
 *
 * // 获取表格对齐方式
 * const align = appStore.tableAlign.value;
 * ```
 */
export const useAppStore = () => useAppConfig();
