/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/hooks/index.ts
 * @Description: 共享 Hooks 统一导出
 */

/**
 * 共享 Hooks 模块
 *
 * @description 导出所有共享的组合式函数，包括：
 * - useAppConfig / useAppStore：应用配置管理
 * - useUserConfig / useUserStore：用户配置管理
 * - useScreenSizeConfig / useScreenSizeStore：屏幕尺寸配置
 * - usePage：页面状态管理
 *
 * @module shared/hooks
 */

/** 应用配置 Hook */
export { useAppConfig, useAppStore } from "./useAppConfig";

/** 用户配置 Hook */
export { useUserConfig, useUserStore } from "./useUserConfig";

/** 屏幕尺寸配置 Hook */
export { useScreenSizeConfig, useScreenSizeStore } from "./useScreenSizeConfig";

/** 页面状态管理 Hook */
export * from "./usePage";

/** 对话框状态管理 Hook */
export { useDialog } from "./useDialog";
export type { UseDialogOptions, UseDialogReturn } from "./useDialog";
