import { useAppConfig } from '@/shared/hooks/useAppConfig';

/**
 * 兼容业务端的应用配置 Store，实现 setTableHeight/setTableWidth 等功能
 */
export const useAppStore = () => useAppConfig();
