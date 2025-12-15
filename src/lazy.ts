/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/lazy.ts
 * @Description: 懒加载统一入口
 */

/**
 * 懒加载模块
 *
 * @description 提供所有组件的懒加载版本，支持代码分割和按需加载。
 *
 * 使用方式：
 * - 直接导入懒加载组件：`import { LazyPageTemplate, LazyFormDialog } from 'vue-admin-kit/lazy'`
 * - 动态获取组件：`import { getAsyncComponent } from 'vue-admin-kit/lazy'`
 * - 预加载组件：`preloadComponents(['select', 'input', 'date'])`
 *
 * @example
 * ```ts
 * // 使用懒加载组件
 * import { LazyPageTemplate, LazyTable } from 'vue-admin-kit/lazy';
 *
 * // 预加载常用组件
 * import { preloadComponents } from 'vue-admin-kit/lazy';
 * preloadComponents(['input', 'select', 'date']);
 * ```
 *
 * @module lazy
 */
import { defineAsyncComponent } from "vue";

/** 异步组件类型 */
type AsyncComponent = ReturnType<typeof defineAsyncComponent>;

// ============== PageTemplate 懒加载组件 ==============
export {
  // 核心组件
  LazyPageTemplate,
  // 弹窗/抽屉
  LazyFormDialog,
  LazyDetailDialog,
  LazyDrawer,
  LazyFileListDialog,
  // 搜索
  LazySearchForm,
  // 表单控件
  LazyAddableInputGroup,
  LazyDate,
  LazyInput,
  LazyInputGroup,
  LazyLine,
  LazyNumber,
  LazyRadio,
  LazySafeHtml,
  LazySelect,
  LazySelectChange,
  LazyTextarea,
  LazyTime,
  LazyUpload,
  LazyUploadCard,
  LazyWangeEitor,
  LazyDictHelper,
  // 工具函数
  asyncComponentLoaders,
  createAsyncComponent,
  getAsyncComponent,
  preloadComponents,
  preloadAllComponents,
  clearAsyncComponentCache,
  type AsyncComponentType,
  type AsyncComponentOptions,
} from "./components/PageTemplate/lazy";

// ============== Table 懒加载组件 ==============

/**
 * Table 组件（懒加载）
 */
export const LazyTable: AsyncComponent = defineAsyncComponent(
  () => import("./components/Table/index.vue")
);

// ============== 类型导出 ==============
export type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
  pageDataType,
  OperateColumn,
  TableColumn,
  TableOptions,
} from "@/types";
