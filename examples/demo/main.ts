import { createApp } from "vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import PageTemplateLib from "@laoda/admin-kit";
import "@laoda/admin-kit/dist/style.css";
import App from "./App.vue";

const app = createApp(App);

// 安装 Element Plus
app.use(ElementPlus);

// 安装组件库
app.use(PageTemplateLib);

app.mount("#app");
