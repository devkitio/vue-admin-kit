# @devkitio/admin-kit

Vue 3 + TypeScript 组件套件，围绕 PageTemplate 与 Table 两大核心组件，帮助你在数分钟内搭建拥有搜索、列表、表单、权限与数据字典能力的后台页面。仓库已完成从 RuoYi 模板的迁移与二次优化，适合直接发布到 npm 或作为团队内部基础库。

## 核心特性

- **全链路 CRUD**：`PageTemplate` + `useState` 提供查询、分页、导出、批量操作与弹窗流程的一站式封装。
- **类型先行**：配置助手、回调上下文、API 约定与权限检查均具备完善的 TypeScript 推导。
- **灵活扩展**：按需导入 Table、hooks、工具函数，自定义日志、错误处理与接口行为，支持 `/page-template`、`/table` 与 `/lazy` 等导出入口。
- **示例齐备**：`examples/demo` 提供从基础到组合的示例，并通过统一的 mock 层模拟真实接口。
- **工程化加固**：Vite 构建、`vue-tsc` 类型导出、ESLint / Prettier 配置与脚本化构建流程一应俱全。
- **上传增强**：上传组件核心逻辑抽象为 Hook，可快速接入自定义校验、同步状态与多端适配。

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
import AdminKit from "@devkitio/admin-kit";
import "@devkitio/admin-kit/dist/style.css";

const app = createApp(App);
app.use(ElementPlus);
app.use(AdminKit); // 自动注册 PageTemplate、Table 及内置的 Element Plus 组件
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

### 其他使用方式

- **按需注册组件**：若不希望 `app.use(AdminKit)`，可以保持对 `PageTemplate`、`Table` 等的按需引入，同时在宿主项目手动执行 `app.use(ElementPlus)` 或注册所需的 Element Plus 组件。
- **懒加载入口**：结合 `@devkitio/admin-kit/lazy` 与 `asyncComponentMap`，可在大型应用或微前端中延迟加载表单控件，降低首屏体积。
- **全局初始化**：调用 `setupPageTemplate()` 可注入表格尺寸解析、字典预加载等全局依赖，确保多处实例共享同一套配置。

## 字典与自定义适配器

- **统一加载接口**：通过 `setupPageTemplate` 注入 `dictLoader`，集中处理字典 API。

  ```ts
  import { setupPageTemplate } from "@devkitio/admin-kit";

  await setupPageTemplate({
    dict: {
      preload: true,
      commonTypes: ["sys_normal_disable", "sys_user_sex"],
      cacheTime: 6 * 60 * 60 * 1000,
    },
    dependencies: {
      dictLoader: async (dictType, options) => {
        const res = await http.get(`/system/dict/data/type/${dictType}`, {
          timeout: options.timeout,
        });
        return {
          success: true,
          data: res.data.map((item: any) => ({
            label: item.dictLabel,
            value: item.dictValue,
            raw: item,
          })),
          fromCache: false,
          loadTime: 0,
        };
      },
    },
  });
  ```

- **组件内使用**：`useDict`、`useDictReactive`、`useDictOptions` 等 Hook 会自动复用缓存。

  ```ts
  const { dictData, loading } = useDictReactive("sys_user_sex");
  const { options } = useDictOptions("sys_normal_disable");
  ```

- **远程搜索适配器**：当表单项开启 `remote` 搜索时，通过 `CUSTOM_ADAPTERS` 注册额外的适配器。

  ```ts
  import { CUSTOM_ADAPTERS, type DictAdapterConfig } from "@devkitio/admin-kit";

  const supplierAdapter: DictAdapterConfig = {
    api: (params) => http.get("/supplier/options", { params }),
    params: ({ searchKey }) => ({ keyword: searchKey }),
    transform: (res) => res.data.map((item: any) => ({
      label: item.name,
      value: item.id,
    })),
  };

  CUSTOM_ADAPTERS.supplierList = supplierAdapter;
  ```

  在 `Select` 或 `SelectChange` 组件中指定 `dictType: "supplierList"` 即可。

## 按需导出与懒加载

- `@devkitio/admin-kit/page-template`：仅引入页面模板及相关配置助手。
- `@devkitio/admin-kit/table`：只使用表格组件与表格 hook。
- `@devkitio/admin-kit/lazy`：通过懒加载入口按需注册组件，便于微前端或模块化场景。

上述入口共享主包的类型定义，可与 `unplugin-vue-components` 或手动注册方式结合使用。

## 项目结构

```text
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

## 近期更新

- **仓库迁移**：组织从 `laoda` 切换为 `devkitio`，统一更新仓库链接、包名与文档指向。
- **构建同步**：对齐 RuoYi 最新 PageTemplate/Table 代码，修复打包流程并新增 `prepublishOnly` 自动构建。
- **懒加载入口**：增加 `@devkitio/admin-kit/lazy` 导出，优化 DetailDialog 结构与字典选项样式细节。
- **表单尺寸注入**：统一 `useFormItemSize` 注入逻辑，示例同步为最新调用方式。
- **上传组件重构**：`Upload` 组件拆分为 Hook + 组件组合，扩展文件限制与状态同步能力。
- **代码规范**：新增 ESLint 配置，修正事件命名与属性排序，提升提交质量。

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

```sh
pnpm lint
pnpm test
pnpm build:full
```

更多规范请参考 `CONTRIBUTING.md` 与 `RELEASE_CHECKLIST.md`。

## 许可协议

MIT License © devkitio
