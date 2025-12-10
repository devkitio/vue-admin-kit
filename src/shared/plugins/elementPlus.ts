/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/shared/plugins/elementPlus.ts
 * @Description: Element Plus 组件按需注册插件
 */
import type { App, Component } from "vue";
import {
  ElButton,
  ElCard,
  ElCol,
  ElDatePicker,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElDrawer,
  ElForm,
  ElFormItem,
  ElIcon,
  ElInput,
  ElInputNumber,
  ElOption,
  ElPagination,
  ElRadio,
  ElRadioButton,
  ElRadioGroup,
  ElRow,
  ElSegmented,
  ElSelect,
  ElSwitch,
  ElTable,
  ElTableColumn,
  ElTag,
  ElTimePicker,
  ElTooltip,
  ElUpload,
  ElLoading,
} from "element-plus";

/**
 * Element Plus 组件列表
 * @description 包含 PageTemplate 所需的所有 Element Plus 组件
 */
const elementPlusComponents: Component[] = [
  ElButton,
  ElCard,
  ElCol,
  ElDatePicker,
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElDrawer,
  ElForm,
  ElFormItem,
  ElIcon,
  ElInput,
  ElInputNumber,
  ElOption,
  ElPagination,
  ElRadio,
  ElRadioButton,
  ElRadioGroup,
  ElRow,
  ElSegmented,
  ElSelect,
  ElSwitch,
  ElTable,
  ElTableColumn,
  ElTag,
  ElTimePicker,
  ElTooltip,
  ElUpload,
];

/**
 * 安装 Element Plus 组件
 *
 * @description 按需注册 PageTemplate 所需的 Element Plus 组件，
 * 避免全量引入造成的包体积过大
 *
 * @param app - Vue 应用实例
 *
 * @example
 * ```ts
 * import { createApp } from 'vue';
 * import { installElementPlus } from 'vue-admin-kit';
 *
 * const app = createApp(App);
 * installElementPlus(app);
 * ```
 */
export function installElementPlus(app: App) {
  elementPlusComponents.forEach((component) => {
    const name = (component as Component & { name?: string }).name;
    if (!name) {
      return;
    }
    if (!app.component(name)) {
      app.component(name, component);
    }
  });

  app.use(ElLoading);
}
