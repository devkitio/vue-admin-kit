/*
 * 共享 Hooks 导出
 */

// 应用配置
export { useAppConfig, useAppStore } from "./useAppConfig";

// 用户配置
export { useUserConfig, useUserStore } from "./useUserConfig";

// 屏幕尺寸配置
export { useScreenSizeConfig, useScreenSizeStore } from "./useScreenSizeConfig";

// usePage Hook (如果存在)
export * from "./usePage";
