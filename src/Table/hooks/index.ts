/*
 * @Date: 2025-11-06 16:40:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/Table/hooks/index.ts
 * @Description: Table hooks 统一导出
 */

/**
 * Table 组件 Hooks 模块
 *
 * @description 提供表格组件所需的各种组合式函数，包括：
 * - 字典列处理（useDictColumns）
 * - 事件监听器管理（useGridEventListeners）
 * - 操作按钮渲染（useOperateButton、useOperateButtons）
 * - 分页处理（usePagination）
 * - 表格配置（useTableConfig）
 * - 权限检查（usePermissionCheck）
 *
 * @module Table/hooks
 */

/** 字典列增强 Hook - 自动处理字典类型列的渲染和筛选 */
export * from "./useDictColumns";

/** 表格事件监听器 Hook - 管理 vxe-grid 事件的监听和转发 */
export * from "./useGridEventListeners";

/** 单个操作按钮创建函数 - 支持普通按钮和下拉分组按钮 */
export * from "./useOperateButton";

/** 操作按钮列表渲染 Hook - 处理权限过滤、显示控制和"更多"下拉 */
export * from "./useOperateButtons";

/** 分页处理 Hook - 管理分页状态和数据刷新 */
export * from "./usePagination";

/** 表格配置 Hook - 组装完整的表格列配置 */
export * from "./useTableConfig";

/** 权限检查 Hook - 提供按钮级权限校验 */
export * from "./usePermissionCheck";
