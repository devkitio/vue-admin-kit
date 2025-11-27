/**
 * @Date: 2025-11-26
 * @Description: PageTemplate 懒加载入口
 *
 * 使用方式:
 * - 按需导入单个组件: import { LazyFormDialog, LazySelect } from '@devkitio/admin-kit/lazy'
 * - 动态获取: import { getAsyncComponent } from '@devkitio/admin-kit/lazy'
 */
import { defineAsyncComponent, type Component } from "vue";

/** 异步组件类型 */
type AsyncComponent = ReturnType<typeof defineAsyncComponent>;

// ============== 核心组件懒加载 ==============

/**
 * PageTemplate 主组件（懒加载）
 */
export const LazyPageTemplate = defineAsyncComponent(
  () => import("./index.vue")
);

// ============== 弹窗/抽屉组件懒加载 ==============

/**
 * 表单弹窗组件（懒加载）
 */
export const LazyFormDialog = defineAsyncComponent(
  () => import("./components/dialogs/FormDialog.vue")
);

/**
 * 详情弹窗组件（懒加载）
 */
export const LazyDetailDialog = defineAsyncComponent(
  () => import("./components/dialogs/DetailDialog.vue")
);

/**
 * 抽屉组件（懒加载）
 */
export const LazyDrawer = defineAsyncComponent(
  () => import("./components/dialogs/Drawer.vue")
);

/**
 * 文件列表弹窗组件（懒加载）
 */
export const LazyFileListDialog = defineAsyncComponent(
  () => import("./components/dialogs/FileListDialog.vue")
);

// ============== 搜索组件懒加载 ==============

/**
 * 搜索表单组件（懒加载）
 */
export const LazySearchForm = defineAsyncComponent(
  () => import("./components/search/SearchForm.vue")
);

// ============== 表单控件懒加载 ==============

/**
 * 可添加输入组组件（懒加载）
 */
export const LazyAddableInputGroup = defineAsyncComponent(
  () => import("./components/formControls/AddableInputGroup.vue")
);

/**
 * 日期选择器组件（懒加载）
 */
export const LazyDate = defineAsyncComponent(
  () => import("./components/formControls/Date.vue")
);

/**
 * 输入框组件（懒加载）
 */
export const LazyInput = defineAsyncComponent(
  () => import("./components/formControls/Input.vue")
);

/**
 * 输入组组件（懒加载）
 */
export const LazyInputGroup = defineAsyncComponent(
  () => import("./components/formControls/InputGroup.vue")
);

/**
 * 分割线组件（懒加载）
 */
export const LazyLine = defineAsyncComponent(
  () => import("./components/formControls/Line.vue")
);

/**
 * 数字输入框组件（懒加载）
 */
export const LazyNumber = defineAsyncComponent(
  () => import("./components/formControls/Number.vue")
);

/**
 * 单选框组件（懒加载）
 */
export const LazyRadio = defineAsyncComponent(
  () => import("./components/formControls/Radio.vue")
);

/**
 * 安全HTML组件（懒加载）
 */
export const LazySafeHtml: AsyncComponent = defineAsyncComponent(
  () => import("./components/formControls/SafeHtml.vue")
);

/**
 * 下拉选择组件（懒加载）
 */
export const LazySelect = defineAsyncComponent(
  () => import("./components/formControls/Select.vue")
);

/**
 * 联动下拉选择组件（懒加载）
 */
export const LazySelectChange = defineAsyncComponent(
  () => import("./components/formControls/SelectChange.vue")
);

/**
 * 多行文本框组件（懒加载）
 */
export const LazyTextarea = defineAsyncComponent(
  () => import("./components/formControls/Textarea.vue")
);

/**
 * 时间选择器组件（懒加载）
 */
export const LazyTime = defineAsyncComponent(
  () => import("./components/formControls/Time.vue")
);

/**
 * 文件上传组件（懒加载）
 */
export const LazyUpload = defineAsyncComponent(
  () => import("./components/formControls/Upload.vue")
);

/**
 * 卡片式上传组件（懒加载）
 */
export const LazyUploadCard = defineAsyncComponent(
  () => import("./components/formControls/UploadCard.vue")
);

/**
 * 富文本编辑器组件（懒加载）
 */
export const LazyWangeEitor = defineAsyncComponent(
  () => import("./components/formControls/WangeEitor.vue")
);

/**
 * 字典辅助组件（懒加载）
 */
export const LazyDictHelper: AsyncComponent = defineAsyncComponent(
  () => import("./components/helpers/DictHelper.vue")
);

// ============== 动态组件工具 ==============

export {
  asyncComponentLoaders,
  createAsyncComponent,
  getAsyncComponent,
  preloadComponents,
  preloadAllComponents,
  clearAsyncComponentCache,
  type AsyncComponentType,
  type AsyncComponentOptions,
} from "./utils/asyncComponentMap";

// ============== 类型导出 ==============

export type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
} from "./types/index";
