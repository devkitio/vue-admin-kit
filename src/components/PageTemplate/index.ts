/**
 * @file PageTemplate 模块入口
 * @description PageTemplate 组件体系的统一导出入口
 *
 * 本模块导出：
 * 1. 核心组件 - PageTemplate 主组件
 * 2. 弹窗组件 - FormDialog、DetailDialog、Drawer、FileListDialog
 * 3. 搜索组件 - SearchForm
 * 4. 表单控件 - Input、Select、Date、Upload 等
 * 5. 辅助组件 - DictHelper
 * 6. 工具函数 - downloadFile、useTableHeightEmitter
 * 7. 类型定义
 *
 * @example
 * import {
 *   PageTemplate,
 *   FormDialog,
 *   SearchForm,
 *   Input,
 *   Select
 * } from 'vue-admin-kit';
 */

// ============================================================
// 核心组件
// ============================================================

/**
 * PageTemplate 主组件
 * @description CRUD 页面模板组件，提供搜索、表格、表单、详情的完整框架
 */
export { default as PageTemplate } from "./index.vue";

// ============================================================
// 弹窗/抽屉组件
// ============================================================

/**
 * FormDialog 表单弹窗组件
 * @description 用于新增/编辑数据的表单弹窗
 */
export { default as FormDialog } from "./components/dialogs/FormDialog.vue";

/**
 * DetailDialog 详情弹窗组件
 * @description 用于查看数据详情的弹窗
 */
export { default as DetailDialog } from "./components/dialogs/DetailDialog.vue";

/**
 * Drawer 抽屉组件
 * @description 侧边滑出的面板组件
 */
export { default as Drawer } from "./components/dialogs/Drawer.vue";

/**
 * FileListDialog 文件列表弹窗
 * @description 用于展示文件列表的弹窗
 */
export { default as FileListDialog } from "./components/dialogs/FileListDialog.vue";

// ============================================================
// 搜索组件
// ============================================================

/**
 * SearchForm 搜索表单组件
 * @description 配置化生成搜索条件表单
 */
export { default as SearchForm } from "./components/search/SearchForm.vue";

// ============================================================
// 表单控件组件
// ============================================================

/**
 * AddableInputGroup 可添加输入组
 * @description 支持动态添加/删除的输入框组
 */
export { default as AddableInputGroup } from "./components/formControls/AddableInputGroup.vue";

/**
 * Date 日期选择器
 * @description 封装 Element Plus 日期选择器，支持日期、日期时间、日期范围等
 */
export { default as Date } from "./components/formControls/Date.vue";

/**
 * Input 输入框
 * @description 封装 Element Plus 输入框，支持后缀单位等
 */
export { default as Input } from "./components/formControls/Input.vue";

/**
 * InputGroup 输入框组
 * @description 多个输入框的组合
 */
export { default as InputGroup } from "./components/formControls/InputGroup.vue";

/**
 * Line 分割线
 * @description 表单中的分割线，可带标题和按钮
 */
export { default as Line } from "./components/formControls/Line.vue";

/**
 * Number 数字输入框
 * @description 封装 Element Plus 数字输入框，支持精度、范围等
 */
export { default as Number } from "./components/formControls/Number.vue";

/**
 * Radio 单选框
 * @description 封装 Element Plus 单选框，支持字典
 */
export { default as Radio } from "./components/formControls/Radio.vue";

/**
 * SafeHtml 安全 HTML 渲染
 * @description 使用 DOMPurify 安全渲染 HTML 内容
 */
export { default as SafeHtml } from "./components/formControls/SafeHtml.vue";

/**
 * Select 下拉选择器
 * @description 封装 Element Plus 下拉选择器，支持字典、远程搜索等
 */
export { default as Select } from "./components/formControls/Select.vue";

/**
 * SelectChange 搜索选择组件
 * @description 支持搜索并选择的组件，常用于关联数据选择
 */
export { default as SelectChange } from "./components/formControls/SelectChange.vue";

/**
 * Textarea 多行文本输入
 * @description 封装 Element Plus 多行文本输入框
 */
export { default as Textarea } from "./components/formControls/Textarea.vue";

/**
 * Time 时间选择器
 * @description 封装 Element Plus 时间选择器
 */
export { default as Time } from "./components/formControls/Time.vue";

/**
 * Upload 文件上传
 * @description 文件上传组件，支持多文件、文件类型限制等
 */
export { default as Upload } from "./components/formControls/Upload.vue";

/**
 * UploadCard 卡片式文件上传
 * @description 卡片样式的文件上传组件，支持多类型文件分组上传
 */
export { default as UploadCard } from "./components/formControls/UploadCard.vue";

/**
 * WangeEitor 富文本编辑器
 * @description 基于 WangEditor 的富文本编辑器组件
 */
export { default as WangeEitor } from "./components/formControls/WangeEitor.vue";

// ============================================================
// 辅助组件
// ============================================================

/**
 * DictHelper 字典转换组件
 * @description 将字典值转换为标签显示，支持 Tag 样式
 */
export { default as DictHelper } from "./components/helpers/DictHelper.vue";

/**
 * DictTag 字典标签组件
 * @description 纯粹的字典标签显示组件
 */
export { default as DictTag } from "@/shared/components/DictTag/index.vue";

// ============================================================
// 类型导出
// ============================================================

/**
 * 配置类型导出
 */
export type {
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
} from "@/types";

// ============================================================
// 工具函数导出
// ============================================================

/**
 * downloadFile 文件下载工具
 * @description 调用下载接口获取 Blob 并保存到本地
 */
export { downloadFile } from "./utils/downloadFile";

/**
 * useTableHeightEmitter 表格高度事件发射器
 * @description 统一触发表格高度更新事件
 */
export { useTableHeightEmitter } from "./utils/useTableHeightEmitter";
