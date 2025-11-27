/**
 * @Date: 2025-11-26
 * @Description: 懒加载统一入口
 *
 * 使用方式:
 * - 直接导入: import { LazyPageTemplate, LazyFormDialog } from '@devkitio/admin-kit/lazy'
 * - 动态获取: import { getAsyncComponent } from '@devkitio/admin-kit/lazy'
 * - 预加载: preloadComponents(['select', 'input', 'date'])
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
} from "./PageTemplate/lazy";

// ============== Table 懒加载组件 ==============

/**
 * Table 组件（懒加载）
 */
export const LazyTable: AsyncComponent = defineAsyncComponent(
  () => import("./Table/index.vue")
);

// ============== 类型导出 ==============
export type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
} from "./PageTemplate/types/index";

export type * from "./Table/types";
