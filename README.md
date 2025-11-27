# @devkitio/admin-kit

Vue 3 + TypeScript 组件套件，围绕 PageTemplate 与 Table 两大核心组件，帮助你在数分钟内搭建拥有搜索、列表、表单、权限与数据字典能力的后台页面。仓库已完成从 RuoYi 模板的迁移与二次优化，适合直接发布到 npm 或作为团队内部基础库。

## 核心特性

- **全链路 CRUD**：`PageTemplate` + `useState` 提供查询、分页、导出、批量操作与弹窗流程的一站式封装。
- **类型先行**：配置助手、回调上下文、API 约定与权限检查均具备完善的 TypeScript 推导。
- **灵活扩展**：按需导入 Table、hooks、工具函数，自定义日志、错误处理与接口行为。
- **示例齐备**：`examples/demo` 提供从基础到组合的示例，并通过统一的 mock 层模拟真实接口。
- **工程化加固**：Vite 构建、`vue-tsc` 类型导出、ESLint / Prettier 配置与脚本化构建流程一应俱全。

## 安装

### 依赖要求

项目依赖 Vue 3 生态与 Element Plus、VXE Table 组合，请确保宿主项目安装以下 peer dependency：

```
pnpm add vue@^3.4.0 element-plus@^2.0.0 vxe-table@^4.0.0 \
  @vueuse/core@^10.0.0 dayjs@^1.11.0 dompurify@^3.0.0 \
  @element-plus/icons-vue@^2.0.0
```

富文本能力可选：

```
pnpm add @wangeditor/editor @wangeditor/editor-for-vue
```

### 安装组件库

```
pnpm add @devkitio/admin-kit
```

> 使用 npm、yarn 时命令保持一致。

## 快速上手

```ts
import { createApp } from "vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import { PageTemplate, useState } from "@devkitio/admin-kit";
import "@devkitio/admin-kit/dist/style.css";

const app = createApp(App);
app.use(ElementPlus);
app.component("PageTemplate", PageTemplate);
app.mount("#app");
```

`useState` 负责驱动分页、表格数据与操作回调：

```ts
import {
  defineApiConfig,
  defineColumnsConfig,
  defineFormConfig,
  definePermissions,
  defineSearchConfig,
  useState,
} from "@devkitio/admin-kit";

const api = defineApiConfig({
  list: (params) => http.get("/customer", { params }),
  add: (payload) => http.post("/customer", payload),
  update: (payload) => http.put("/customer/" + payload.id, payload),
  delete: (ids) => http.delete("/customer", { data: ids }),
});

const searchConfig = defineSearchConfig([
  { prop: "name", label: "客户名称", type: "Input" },
  {
    prop: "status",
    label: "状态",
    type: "Select",
    dictType: "sys_normal_disable",
  },
]);

const formConfig = defineFormConfig([
  { prop: "name", label: "客户名称", type: "Input", required: true },
  { prop: "contact", label: "联系方式", type: "Input" },
]);

const columnsConfig = defineColumnsConfig([
  { field: "id", title: "ID", width: 80 },
  { field: "name", title: "客户名称", minWidth: 160 },
  { field: "status", title: "状态", dictType: "sys_normal_disable" },
]);

const permissions = definePermissions({
  add: ["system:customer:add"],
  edit: ["system:customer:edit"],
  delete: ["system:customer:remove"],
});

const { data, getData, autoIntegrateOperations } = useState({
  searchConfig,
  formConfig,
  columnsConfig,
  params: { status: "0" },
  requestHandlers: {
    onError(context) {
      console.error("请求失败", context);
    },
    onSuccess(context) {
      console.log("请求成功", context);
    },
  },
});
```

在组件中使用：

```vue
<template>
  <PageTemplate ref="pageTemplateRef" v-bind="data" />
</template>

<script setup lang="ts">
const pageTemplateRef = ref();

onMounted(() => {
  getData(api.list);
  autoIntegrateOperations(pageTemplateRef, api, permissions);
});
</script>
```

## 项目结构

```
PageTemplate/
├── src/
│   ├── PageTemplate/        # 页面模板组件、hooks、配置助手
│   ├── Table/               # 表格组件与工具
│   ├── shared/              # 通用类型、组件、工具
│   └── index.ts             # 对外入口
├── examples/demo/          # 组合示例与统一 mock 数据
├── docs/                   # 文档（guide、api、legacy 等）
├── scripts/                # 构建与运维脚本
└── tests/                  # 单元测试入口
```

历史迁移材料归档在 `docs/legacy/`，保持可追溯同时避免干扰主文档。

## 开发与构建脚本

| 命令               | 说明                   |
| ------------------ | ---------------------- |
| `pnpm dev`         | 启动示例站点（Vite）   |
| `pnpm build`       | 构建产物（ESM + UMD）  |
| `pnpm build:types` | 导出类型定义并处理别名 |
| `pnpm build:full`  | 同时执行打包与类型导出 |
| `pnpm lint`        | ESLint 全量检查        |
| `pnpm test`        | 运行单元测试脚本       |
| `pnpm docs:types`  | 基于源代码生成类型报告 |

## 文档导航

- `docs/guide/`：入门说明、最佳实践。
- `docs/components/`：组件属性、事件与插槽说明。
- `docs/examples/`：示例代码与截图。
- `docs/api/`：API 配置与类型定义。
- `docs/legacy/`：迁移记录、对比分析等历史资料。

## 贡献指南

欢迎通过 Pull Request 或 Issue 参与共建。提交代码前请执行：

```
pnpm lint
pnpm test
pnpm build:full
```

更多规范请参考 `CONTRIBUTING.md` 与 `RELEASE_CHECKLIST.md`。

## 许可协议

MIT License © devkitio
