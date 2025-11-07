import { createApp } from "vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
// 直接从源码导入，用于本地开发
import PageTemplate from "@/PageTemplate/index.vue";
import Table from "@/Table/index.vue";
import App from "./App.vue";

const app = createApp(App);

// 安装 Element Plus
app.use(ElementPlus);

// 注册组件
app.component("PageTemplate", PageTemplate);
app.component("Table", Table);

app.mount("#app");
