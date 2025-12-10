<!--
 * @Date: 2025-11-25 15:31:18
 * @LastEditTime: 2025-12-10 14:16:12
 * @FilePath: /ruoyi/PageTemplate/README.md
 * @Description:
-->

# @devkitio/admin-kit

企业级 Vue3 后台管理系统组件工具套件，基于 Element Plus 和 VXE-Table，提供开箱即用的 CRUD 页面模板。

## 特性

- 🚀 **配置驱动** - 通过 JSON 配置快速生成搜索表单、数据表格、详情弹窗、编辑表单
- 📦 **开箱即用** - 内置常用表单控件、字典管理、文件上传等功能
- 🎨 **高度可定制** - 支持自定义组件、字典适配器、权限控制
- 📱 **响应式设计** - 支持根据屏幕尺寸自动调整表单项大小
- 🔧 **TypeScript** - 完整的类型定义，提供良好的开发体验

## 安装

```bash
npm install @devkitio/admin-kit
# 或
pnpm add @devkitio/admin-kit
```

## 依赖要求

```json
{
  "vue": "^3.4.0",
  "element-plus": "^2.0.0",
  "vxe-table": "^4.0.0",
  "@element-plus/icons-vue": "^2.0.0",
  "@vueuse/core": "^10.0.0",
  "dayjs": "^1.11.0"
}
```

## 快速开始

### 1. 引入样式

```typescript
// main.ts
import "@devkitio/admin-kit/style.css";
```

### 2. 初始化配置

```typescript
// src/config/pageTemplate/index.ts
import { setupPageTemplate } from "@devkitio/admin-kit";
import { getDicts } from "@/api/system/dict/data";
import { uploadOss, delOss } from "@/api/system/oss";

export function setupPageTemplateConfig() {
  setupPageTemplate({
    ui: {
      formItemSize: "default", // 'small' | 'default' | 'large'
    },
    dependencies: {
      // 字典加载器
      dictLoader: async (dictType) => {
        const res = await getDicts(dictType);
        const data = (res.data || []).map((item: any) => ({
          label: item.dictLabel,
          value: item.dictValue,
          elTagType: item.listClass,
          raw: item,
        }));
        return { success: true, data, fromCache: false, loadTime: 0 };
      },
      // OSS 文件上传/删除 API（Upload 组件需要）
      oss: {
        uploadOSS: async (file: File | FormData) => {
          const formData =
            file instanceof FormData
              ? file
              : (() => {
                  const fd = new FormData();
                  fd.append("files", file);
                  return fd;
                })();
          const res = await uploadOss(formData);
          return {
            url: res.data?.url || "",
            fileName: res.data?.fileName || "",
            ossId: res.data?.ossId || "",
          };
        },
        deleteOSS: async (ossId: string | number) => {
          const res = await delOss(ossId);
          return { code: res.code, msg: res.msg };
        },
      },
      // 表格高度计算（可选）
      tableHeightResolver: () => window.innerHeight - 300,
      // 自定义字典适配器（可选）
      customAdapters: {},
    },
  });
}
```

### 3. 在 main.ts 中调用

```typescript
// main.ts
import { setupPageTemplateConfig } from "@/config/pageTemplate";

// 在 app.use(store) 之后调用
setupPageTemplateConfig();
```

## 基础用法

### 创建 CRUD 页面

```vue
<script setup lang="ts">
import { useState, PageTemplate, Table } from "@devkitio/admin-kit";
import type { PageTemplateExposed } from "@devkitio/admin-kit";

const pageTemplateRef = ref<PageTemplateExposed>();

// 定义页面状态
useState({
  // API 配置
  api: {
    list: (params) => getList(params),
    add: (data) => addItem(data),
    edit: (data) => updateItem(data),
    delete: (id) => deleteItem(id),
    detail: (id) => getDetail(id),
  },
  // 搜索配置
  searchConfig: [
    { type: "input", prop: "name", label: "名称" },
    { type: "select", prop: "status", label: "状态", dictType: "sys_status" },
  ],
  // 表单配置
  formConfig: [
    { type: "input", prop: "name", label: "名称", required: true },
    { type: "select", prop: "status", label: "状态", dictType: "sys_status" },
  ],
  // 列配置
  columnsConfig: [
    { field: "name", title: "名称" },
    { field: "status", title: "状态", dictType: "sys_status" },
  ],
  // 表格选项
  tableOptions: {
    operateColumns: [
      {
        title: "编辑",
        onClick: (row) => pageTemplateRef.value?.handleEdit(row),
      },
      {
        title: "删除",
        onClick: (row) => pageTemplateRef.value?.handleDelete(row),
      },
    ],
  },
});
</script>

<template>
  <PageTemplate ref="pageTemplateRef">
    <template #table>
      <Table />
    </template>
  </PageTemplate>
</template>
```

## 配置详解

### 搜索配置 (searchConfig)

```typescript
import { defineSearchConfig } from "@devkitio/admin-kit";

const searchConfig = defineSearchConfig([
  {
    type: "input", // 组件类型
    prop: "name", // 字段名
    label: "名称", // 标签
    span: 8, // 栅格占比 (24栅格)
    placeholder: "请输入名称",
  },
  {
    type: "select",
    prop: "status",
    label: "状态",
    dictType: "sys_status", // 使用字典
    filterable: true, // 可搜索
  },
  {
    type: "date",
    prop: "createTime",
    label: "创建时间",
    dateType: "daterange", // 日期范围
  },
]);
```

### 表单配置 (formConfig)

```typescript
import { defineFormConfig } from "@devkitio/admin-kit";

const formConfig = defineFormConfig([
  {
    type: "input",
    prop: "name",
    label: "名称",
    required: true,
    rules: [{ min: 2, max: 50, message: "长度在 2 到 50 个字符" }],
  },
  {
    type: "number",
    prop: "price",
    label: "价格",
    min: 0,
    precision: 2,
    suffix: "元",
  },
  {
    type: "select",
    prop: "category",
    label: "分类",
    options: [
      { label: "分类A", value: "a" },
      { label: "分类B", value: "b" },
    ],
    multiple: true,
  },
  {
    type: "upload",
    prop: "files",
    label: "附件",
    uploadConfigList: [
      { prop: "attachment", label: "上传附件", bizType: "attachment" },
    ],
  },
  {
    type: "editor",
    prop: "content",
    label: "内容",
    span: 24,
  },
  {
    type: "line",
    label: "其他信息", // 分割线
  },
]);
```

### 列配置 (columnsConfig)

```typescript
import { defineColumnsConfig } from "@devkitio/admin-kit";

const columnsConfig = defineColumnsConfig([
  { type: "checkbox", width: 50 },
  { type: "seq", title: "序号", width: 60 },
  { field: "name", title: "名称", minWidth: 120 },
  {
    field: "status",
    title: "状态",
    dictType: "sys_status",
    displayType: "tag", // 'text' | 'tag'
  },
  { field: "createTime", title: "创建时间", width: 160 },
]);
```

### API 配置

```typescript
import { defineApiConfig } from "@devkitio/admin-kit";

const api = defineApiConfig({
  list: (params) => request.get("/api/list", { params }),
  add: (data) => request.post("/api/add", data),
  edit: (data) => request.put("/api/edit", data),
  delete: (id) => request.delete(`/api/delete/${id}`),
  detail: (id) => request.get(`/api/detail/${id}`),
  batchDelete: (ids) => request.delete("/api/batch", { data: { ids } }),
  export: (params) =>
    request.get("/api/export", { params, responseType: "blob" }),
  import: (file) => request.post("/api/import", file),
});
```

## 组件类型

| 类型           | 说明         | 特有属性                                                  |
| -------------- | ------------ | --------------------------------------------------------- |
| `input`        | 输入框       | `suffix`, `suffixType`                                    |
| `textarea`     | 多行输入     | `rows`                                                    |
| `number`       | 数字输入     | `min`, `max`, `precision`, `step`                         |
| `select`       | 下拉选择     | `options`, `dictType`, `multiple`, `filterable`, `remote` |
| `radio`        | 单选         | `options`, `dictType`                                     |
| `date`         | 日期选择     | `dateType`: `date`/`datetime`/`daterange`/`datetimerange` |
| `time`         | 时间选择     | `timeFormat`: `HH:mm:ss`/`HH:mm`                          |
| `upload`       | 文件上传     | `uploadConfigList`                                        |
| `uploadCard`   | 卡片上传     | `uploadConfigList`                                        |
| `editor`       | 富文本编辑器 | -                                                         |
| `line`         | 分割线       | `btnClick`, `btnTitle`                                    |
| `inputGroup`   | 输入组       | `children`                                                |
| `selectChange` | 搜索选择     | `dictType`, `change`, `mounted`                           |

## 字典管理

### 使用字典

```typescript
import { useDict, useDictLabel, getDictLabel } from "@devkitio/admin-kit";

// 响应式获取字典数据
const { dictData, loaded } = useDict("sys_status");

// 获取字典标签
const statusLabel = useDictLabel("sys_status", "1");

// 同步获取（需确保已加载）
const label = getDictLabel("sys_status", "1");
```

### 自定义字典适配器

```typescript
// src/utils/dictAdapters.ts
import type { DictAdapterConfig } from "@devkitio/admin-kit";

export const CUSTOM_ADAPTERS: Record<string, DictAdapterConfig> = {
  // 自定义适配器：保险专员
  insurance_commissioner: {
    api: () => getCommissionerList(),
    params: () => ({ roleCode: "commissioner" }),
    transform: (response) => {
      const data = response?.data || response;
      return data.map((item: any) => ({
        label: item.name,
        value: String(item.id),
      }));
    },
  },
};

// 在配置中注册
setupPageTemplate({
  dependencies: {
    customAdapters: CUSTOM_ADAPTERS,
  },
});
```

## OSS 文件上传配置

Upload 和 UploadCard 组件需要配置 OSS API 才能正常工作。

### 配置 OSS API

```typescript
import { setupPageTemplate } from "@devkitio/admin-kit";
import { uploadOss, delOss } from "@/api/system/oss";

setupPageTemplate({
  dependencies: {
    oss: {
      // 上传文件
      uploadOSS: async (file: File | FormData) => {
        const formData =
          file instanceof FormData
            ? file
            : (() => {
                const fd = new FormData();
                fd.append("files", file);
                return fd;
              })();
        const res = await uploadOss(formData);
        // 返回格式必须包含 url, fileName, ossId
        return {
          url: res.data?.url || "",
          fileName: res.data?.fileName || res.data?.originalName || "",
          ossId: res.data?.ossId || "",
        };
      },
      // 删除文件
      deleteOSS: async (ossId: string | number) => {
        const res = await delOss(ossId);
        return { code: res.code, msg: res.msg };
      },
    },
  },
});
```

### OSS API 接口类型

```typescript
interface OssApi {
  /**
   * 上传文件到 OSS
   * @param file 文件对象或 FormData
   * @returns Promise<{ url: string; fileName: string; ossId?: string }>
   */
  uploadOSS(file: File | FormData): Promise<{
    url: string;
    fileName: string;
    ossId?: string | number;
  }>;

  /**
   * 删除 OSS 文件
   * @param ossId 文件 ID
   * @returns Promise<{ code: number; msg?: string }>
   */
  deleteOSS(ossId: string | number): Promise<{
    code: number;
    msg?: string;
  }>;
}
```

### Upload 组件使用示例

```typescript
const formConfig = [
  {
    type: "upload",
    prop: "attachments",
    label: "附件",
    uploadConfigList: [
      {
        prop: "files",
        label: "上传文件",
        bizType: "attachment", // 业务类型，会传给后端
        limit: 5, // 最大文件数
        accept: ".pdf,.doc,.docx,.xls,.xlsx", // 允许的文件类型
      },
    ],
  },
  {
    type: "uploadCard",
    prop: "images",
    label: "图片",
    uploadConfigList: [
      {
        prop: "coverImage",
        label: "封面图",
        bizType: "cover",
        limit: 1,
        accept: ".jpg,.jpeg,.png,.gif",
      },
    ],
  },
];
```

## PageTemplate 组件

### Props

| 属性              | 类型                        | 默认值       | 说明                   |
| ----------------- | --------------------------- | ------------ | ---------------------- |
| `autoIntegration` | `boolean`                   | `true`       | 是否自动集成 CRUD 操作 |
| `autoGetList`     | `boolean`                   | `true`       | 是否自动获取列表数据   |
| `provideName`     | `string`                    | `'pageData'` | provide 注入名称       |
| `size`            | `'small'/'default'/'large'` | -            | 表单项尺寸             |

### Events

| 事件                | 参数       | 说明         |
| ------------------- | ---------- | ------------ |
| `search`            | -          | 搜索时触发   |
| `reset`             | -          | 重置时触发   |
| `getDataSuccess`    | `response` | 获取数据成功 |
| `submitDataSuccess` | -          | 提交成功     |
| `drawerClose`       | -          | 抽屉关闭     |

### Exposed Methods

```typescript
interface PageTemplateExposed {
  handleAdd: (data?: object, row?: object) => void;
  handleEdit: (row: object) => void;
  handleDetail: (row: object) => void;
  handleDelete: (row: object | object[]) => void;
  handleSearch: () => void;
  handleReset: () => void;
  importFile: (api, templateName, successCallback?) => void;
  downloadFile: (api, fileName) => void;
}
```

### Slots

| 插槽     | 说明             |
| -------- | ---------------- |
| `header` | 页面头部         |
| `search` | 自定义搜索区域   |
| `table`  | 表格区域（必须） |
| `form`   | 自定义表单内容   |
| `detail` | 自定义详情内容   |

## 配置工具函数

### 列配置工具

```typescript
import {
  col,
  getColumnConfig,
  registerColumnConfig,
  withUnit,
} from "@devkitio/admin-kit";

// 注册通用列配置
registerColumnConfig("money", {
  align: "right",
  formatter: ({ cellValue }) => withUnit(cellValue, "元"),
});

// 使用
const columns = [
  col("money", { field: "price", title: "价格" }),
  getColumnConfig("money", { field: "amount", title: "金额" }),
];
```

### 表单配置工具

```typescript
import { formCol, registerFormConfig } from "@devkitio/admin-kit";

// 注册通用表单配置
registerFormConfig("phone", {
  type: "input",
  rules: [{ pattern: /^1[3-9]\d{9}$/, message: "请输入正确的手机号" }],
});

// 使用
const formConfig = [formCol("phone", { prop: "mobile", label: "手机号" })];
```

### 表格操作配置工具

```typescript
import {
  defineTableOperations,
  defineOperateColumns,
  showWhen,
  showWhenIn,
} from "@devkitio/admin-kit";

// 定义工具栏按钮（带类型提示）
const toolbarConfig = defineTableOperations([
  {
    type: "primary",
    title: "新增",
    icon: "Plus",
    onClick: () => pageTemplateRef.value?.handleAdd(),
    show: showWhen("status", "1"), // 简化的显示条件
    fixed: "left",
  },
  {
    type: "primary",
    title: "导出",
    icon: "Download",
    fixed: "right",
    onClick: (data) => exportFn(data.params),
  },
]);

// 定义行操作按钮（带类型提示）
const operateConfig = defineOperateColumns([
  {
    type: "info",
    title: "详情",
    link: true,
    onClick: (row) => router.push(`/detail/${row.id}`),
  },
  {
    type: "primary",
    title: "编辑",
    link: true,
    onClick: (row) => pageTemplateRef.value?.handleEdit(row),
    show: showWhen("status", "1"),
  },
]);

// 组合显示条件
import { showAll, showAny } from "@devkitio/admin-kit";

// AND 条件：状态为1且类型为admin
const showForActiveAdmin = showAll(
  showWhen("status", "1"),
  showWhen("type", "admin")
);

// OR 条件：状态为1或2
const showForActiveOrPending = showWhenIn("status", ["1", "2"]);
```

### 确认操作工具

```typescript
import {
  useConfirmAction,
  confirmAction,
  createStatusToggle,
} from "@devkitio/admin-kit";

// Hook 形式
const { confirmAction } = useConfirmAction();

// 基础用法
await confirmAction("确定删除吗？", async () => {
  await deleteApi(id);
});

// 自定义成功消息
await confirmAction("确定提交吗？", submitFn, "提交成功");

// 带回调判断
const success = await confirmAction("确定吗？", actionFn);
if (success) {
  refreshList();
}

// 直接函数调用（不需要 hook）
import { confirmAction } from "@devkitio/admin-kit";
await confirmAction("确定删除吗？", deleteFn);

// 创建状态切换函数（上架/下架场景）
const toggleStatus = createStatusToggle(updateStatusApi, getData);

// 在操作列中使用
{
  title: '下架',
  onClick: (row) => toggleStatus(row.id, '0', '确定下架该商品吗？')
}
```

## 响应式尺寸

```typescript
import { computed } from "vue";
import { useScreenSizeStore } from "@/store/modules/screen";

setupPageTemplate({
  ui: {
    // 传入 getter 函数实现响应式
    formItemSize: () => {
      const screenStore = useScreenSizeStore();
      return screenStore.isLargeScreen ? "large" : "default";
    },
  },
});
```

## 完整示例

```vue
<script setup lang="ts" name="UserManagement">
import { ref } from "vue";
import {
  useState,
  PageTemplate,
  Table,
  defineSearchConfig,
  defineFormConfig,
  defineColumnsConfig,
  defineApiConfig,
  definePermissions,
} from "@devkitio/admin-kit";
import type { PageTemplateExposed } from "@devkitio/admin-kit";
import { listUser, addUser, updateUser, deleteUser, getUser } from "@/api/user";

const pageTemplateRef = ref<PageTemplateExposed>();

const searchConfig = defineSearchConfig([
  { type: "input", prop: "userName", label: "用户名" },
  { type: "input", prop: "phone", label: "手机号" },
  {
    type: "select",
    prop: "status",
    label: "状态",
    dictType: "sys_normal_disable",
  },
]);

const formConfig = defineFormConfig([
  { type: "input", prop: "userName", label: "用户名", required: true },
  { type: "input", prop: "nickName", label: "昵称", required: true },
  { type: "input", prop: "phone", label: "手机号" },
  { type: "input", prop: "email", label: "邮箱" },
  { type: "radio", prop: "sex", label: "性别", dictType: "sys_user_sex" },
  {
    type: "radio",
    prop: "status",
    label: "状态",
    dictType: "sys_normal_disable",
  },
  { type: "textarea", prop: "remark", label: "备注", span: 24 },
]);

const columnsConfig = defineColumnsConfig([
  { type: "checkbox", width: 50 },
  { type: "seq", title: "序号", width: 60 },
  { field: "userName", title: "用户名", minWidth: 100 },
  { field: "nickName", title: "昵称", minWidth: 100 },
  { field: "phone", title: "手机号", width: 120 },
  {
    field: "status",
    title: "状态",
    dictType: "sys_normal_disable",
    displayType: "tag",
    width: 80,
  },
  { field: "createTime", title: "创建时间", width: 160 },
]);

const api = defineApiConfig({
  list: listUser,
  add: addUser,
  edit: updateUser,
  delete: deleteUser,
  detail: getUser,
});

const permissions = definePermissions({
  add: ["system:user:add"],
  edit: ["system:user:edit"],
  delete: ["system:user:remove"],
});

useState({
  api,
  searchConfig,
  formConfig,
  columnsConfig,
  tableOptions: {
    tableOperationConfig: [
      {
        title: "新增",
        icon: "Plus",
        type: "primary",
        hasPermi: permissions.add,
        onClick: () => pageTemplateRef.value?.handleAdd(),
      },
    ],
    operateColumns: [
      {
        title: "编辑",
        hasPermi: permissions.edit,
        onClick: (row) => pageTemplateRef.value?.handleEdit(row),
      },
      {
        title: "删除",
        hasPermi: permissions.delete,
        onClick: (row) => pageTemplateRef.value?.handleDelete(row),
      },
    ],
  },
});
</script>

<template>
  <PageTemplate ref="pageTemplateRef">
    <template #table>
      <Table />
    </template>
  </PageTemplate>
</template>
```

## License

MIT
