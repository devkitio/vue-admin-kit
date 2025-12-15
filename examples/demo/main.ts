import { createApp } from "vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import VXETable from "vxe-table";
import "vxe-table/lib/style.css";
// 直接从源码导入，用于本地开发
import PageTemplate from "@/components/PageTemplate/index.vue";
import Table from "@/components/Table/index.vue";
import App from "./App.vue";

const app = createApp(App);

// 安装 Element Plus
app.use(ElementPlus);

// 安装 VXE Table
app.use(VXETable);

// 注册所有 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 注册组件
app.component("PageTemplate", PageTemplate);
app.component("Table", Table);

app.mount("#app");
