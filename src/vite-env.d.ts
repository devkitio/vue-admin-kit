/**
 * @file Vite 环境类型声明文件
 * @description 为 TypeScript 提供 Vite 项目中特殊模块的类型定义
 */

/**
 * 引入 Vite 客户端类型定义
 * 这行代码让 TypeScript 识别 Vite 特有的功能：
 * - import.meta.env（环境变量，如 VITE_API_URL）
 * - import.meta.hot（热更新 API）
 * - 静态资源导入（如 import logo from './logo.png'）
 */
/// <reference types="vite/client" />

/**
 * 声明所有 .vue 文件的模块类型
 *
 * TypeScript 原生不认识 .vue 文件，这个声明告诉 TS：
 * "当你看到 import Xxx from 'xxx.vue' 时，把它当作一个 Vue 组件"
 *
 * DefineComponent<{}, {}, any> 的三个泛型参数：
 * - 第一个 {}: Props 类型（这里用空对象表示任意 props）
 * - 第二个 {}: 组件实例暴露的方法/属性
 * - 第三个 any: 组件的 data 类型
 */
declare module "*.vue" {
  import type { DefineComponent } from "vue";
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

/**
 * 声明路径别名 @/ 下的 Vue 组件模块
 *
 * 虽然上面已经声明了 *.vue，但使用路径别名（如 @/components/...）时
 * TypeScript 有时无法正确解析，所以需要单独声明这些模块
 */

// PageTemplate 主组件
declare module "@/components/PageTemplate/index.vue" {
  import type { DefineComponent } from "vue";
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  const component: DefineComponent<{}, {}, any>;
  export default component;
}

// Table 主组件
declare module "@/components/Table/index.vue" {
  import type { DefineComponent } from "vue";
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  const component: DefineComponent<{}, {}, any>;
  export default component;
}
