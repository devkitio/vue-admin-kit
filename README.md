<!--
 * @Date: 2025-11-25 15:31:18
 * @LastEditTime: 2025-12-19 17:31:18
 * @FilePath: /PageTemplate/README.md
 * @Description:
-->

# vue-admin-kit

企业级 Vue3 后台管理系统组件工具套件，基于 Element Plus 和 VXE-Table，提供开箱即用的 CRUD 页面模板。

## 特性

- 🚀 **配置驱动** - 通过 JSON 配置快速生成搜索表单、数据表格、详情弹窗、编辑表单
- 📦 **开箱即用** - 内置常用表单控件、字典管理、文件上传等功能
- 🎨 **高度可定制** - 支持自定义组件、字典适配器、权限控制
- 📱 **响应式设计** - 支持根据屏幕尺寸自动调整表单项大小
- 🔧 **TypeScript** - 完整的类型定义，提供良好的开发体验

## 安装

```bash
npm install vue-admin-kit
# 或
pnpm add vue-admin-kit
```

需要安装以下 peerDependencies：

```json
{
  "vue": "^3.4.0",
  "element-plus": "^2.0.0",
  "vxe-pc-ui": "^4.0.0",
  "vxe-table": "^4.0.0",
  "xe-utils": "^3.0.0",
  "@element-plus/icons-vue": "^2.0.0",
  "@vueuse/core": "^10.0.0"
}
```

## 快速开始

### 1. 引入样式

```typescript
// main.ts
import "vue-admin-kit/style.css";
```

### 2. 初始化配置

```typescript
// src/config/pageTemplate/index.ts
import { setupPageTemplate } from "vue-admin-kit";
import { getDicts } from "@/api/system/dict/data";
import { uploadOSS, deleteOSS } from "@/api/system/oss";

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
          const res = await uploadOSS(formData);
          return {
            url: res.data?.url || "",
            fileName: res.data?.fileName || "",
            ossId: res.data?.ossId || "",
          };
        },
        deleteOSS: async (ossId: string | number) => {
          const res = await deleteOSS(ossId);
          return { code: res.code, msg: res.msg };
        },
      },
      // 表格高度计算（可选）
      // formHeight: 搜索表单高度，otherHeight: Table 组件传入的额外高度偏移
      calculateHeight: (formHeight, otherHeight = 0) => {
        return window.innerHeight - formHeight - otherHeight - 200;
      },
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
import { useState, PageTemplate, Table } from "vue-admin-kit";
import type { PageTemplateExposed } from "vue-admin-kit";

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
import { defineSearchConfig } from "vue-admin-kit";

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
import { defineFormConfig } from "vue-admin-kit";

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
import { defineColumnsConfig } from "vue-admin-kit";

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

### 标签列渲染 (tags)

在单元格内容后追加显示标签数组，适用于展示客户标签、风险标识等场景。

```typescript
import { defineColumnsConfig } from "vue-admin-kit";

const columnsConfig = defineColumnsConfig([
  {
    field: "customerName",
    title: "客户名称",
    // 静态标签：直接写死标签数据，支持 Element Plus Tag 所有属性
    tags: {
      data: [
        { label: "VIP", type: "success" },
        { label: "重点客户", type: "warning", effect: "dark" },
      ],
    },
  },
  {
    field: "tagList",
    title: "标签",
    // 最简用法：不写 field，自动从当前列的 field 读取
    tags: {},
  },
  {
    field: "supplierName",
    title: "供应商名称",
    // 从其他字段读取标签数据
    tags: {
      field: "riskTags", // 标签数据来源字段
    },
  },
  {
    field: "supplierName",
    title: "供应商名称",
    // 按标签文本映射类型样式
    tags: {
      field: "riskTags",
      typeMap: {
        利宝黑: "danger",
        黑名单: "danger",
        VIP: "success",
        新客户: "info",
      },
    },
  },
  {
    field: "productName",
    title: "产品名称",
    // 限制显示数量
    tags: {
      field: "labels",
      max: 3, // 最多显示 3 个，超出显示 "+N"
      size: "small",
      effect: "plain",
    },
  },
  {
    field: "orderNo",
    title: "订单号",
    // 按标签文本映射完整属性
    tags: {
      field: "statusTags",
      propsMap: {
        紧急: { type: "danger", effect: "dark" },
        已完成: { type: "success", effect: "light" },
        处理中: { type: "warning", effect: "plain" },
      },
    },
  },
]);
```

#### 支持的数据格式

```typescript
// 1. 字符串数组（最常用）
row.tagList = ["利宝黑", "VIP", "新客户"];

// 2. 对象数组（自带类型）
row.tagList = [
  { label: "利宝黑", type: "danger" },
  { label: "VIP", type: "success" },
];

// 3. 单字符串
row.tagList = "利宝黑";
```

#### TagConfig 配置项

| 属性       | 类型                                | 说明                                       |
| ---------- | ----------------------------------- | ------------------------------------------ |
| `data`     | `TagData`                           | 静态标签数据，直接渲染（优先级高于 field） |
| `field`    | `string`                            | 标签数据来源字段，默认使用当前列的 `field` |
| `typeMap`  | `Record<string, TagType>`           | 按标签文本映射类型样式                     |
| `propsMap` | `Record<string, Partial<TagProps>>` | 按标签文本映射完整 Tag 属性                |
| `max`      | `number`                            | 最大显示数量，超出显示 "+N"                |
| `type`     | `TagType`                           | 默认标签类型                               |
| `size`     | `'large' \| 'default' \| 'small'`   | 标签尺寸                                   |
| `effect`   | `'dark' \| 'light' \| 'plain'`      | 标签主题                                   |

#### 属性优先级

从低到高：内置默认值 → TagConfig 属性 → propsMap 映射 → typeMap 映射 → TagItem 自带属性

### API 配置

```typescript
import { defineApiConfig } from "vue-admin-kit";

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
import {
  useDict,
  useDictReactive,
  useDictLabel,
  useDictOptions,
  useDictTagType,
  getDictLabel,
  getDictLabels,
  preloadDicts,
  clearDictCache,
  isDictLoaded,
  areDictsLoaded,
} from "vue-admin-kit";

// 响应式获取字典数据
const { dictData, loaded } = useDict("sys_status");

// 响应式字典（返回 ref）
const statusDict = useDictReactive("sys_status");

// 获取字典标签
const statusLabel = useDictLabel("sys_status", "1");

// 获取字典选项列表（用于 Select 组件）
const statusOptions = useDictOptions("sys_status");

// 获取字典标签类型（用于 Tag 组件）
const tagType = useDictTagType("sys_status", "1"); // 'success' | 'warning' | 'danger' 等

// 同步获取（需确保已加载）
const label = getDictLabel("sys_status", "1");

// 批量获取标签
const labels = getDictLabels("sys_status", ["1", "2"]); // ['启用', '禁用']

// 预加载字典
await preloadDicts(["sys_status", "sys_yes_no", "sys_user_sex"]);

// 清除字典缓存
clearDictCache("sys_status"); // 清除单个
clearDictCache(); // 清除全部

// 检查字典是否已加载
const loaded = isDictLoaded("sys_status");
const allLoaded = areDictsLoaded(["sys_status", "sys_yes_no"]);
```

### 自定义字典适配器

```typescript
// src/utils/dictAdapters.ts
import type { DictAdapterConfig } from "vue-admin-kit";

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
import { setupPageTemplate } from "vue-admin-kit";
import { uploadOSS, deleteOSS } from "@/api/system/oss";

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
        const res = await uploadOSS(formData);
        // 返回格式必须包含 url, fileName, ossId
        return {
          url: res.data?.url || "",
          fileName: res.data?.fileName || res.data?.originalName || "",
          ossId: res.data?.ossId || "",
        };
      },
      // 删除文件
      deleteOSS: async (ossId: string | number) => {
        const res = await deleteOSS(ossId);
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

配置工具采用"注册-使用"模式，在项目启动时统一注册配置，页面中按名称获取。

### 项目初始化配置

```typescript
// src/config/columnConfigs/index.ts
import { setupColumnConfigs } from "./columns";
import { setupFormConfigs } from "./forms";
import { setupSearchConfigs } from "./search";

export function setupAllConfigs() {
  setupColumnConfigs();
  setupFormConfigs();
  setupSearchConfigs();
}

// 在 pageTemplate 配置中调用
setupPageTemplate({ ... });
setupAllConfigs();
```

### 列配置工具

#### 注册列配置

```typescript
// src/config/columnConfigs/columns.ts
import { col, withUnit, registerColumnConfigs } from "vue-admin-kit";

export function setupColumnConfigs() {
  registerColumnConfigs([
    // 通用列
    col("checkbox", { type: "checkbox", fixed: "left", width: 70, title: "" }),
    col("序号", { type: "seq", minWidth: 100 }),
    col("创建时间", { field: "createTime", sortable: true }),

    // 业务列
    col("客户名称", { field: "customerName", minWidth: 400 }),
    col("供应商名称", { field: "supplierName", minWidth: 400 }),
    col("供应商等级", {
      field: "supplierGrade",
      dictType: "supplier_grade",
      displayType: "tag",
    }),

    // 金额列（带单位格式化）
    col("价格", { field: "price", formatter: withUnit("元") }),
    col("服务费", { field: "serviceFee", formatter: withUnit("元") }),
  ]);
}
```

#### 使用 getColumnConfig

```typescript
// 页面中使用
import { defineColumnsConfig, getColumnConfig } from "vue-admin-kit";

// 方式1：批量获取（推荐）
const columnsConfig = defineColumnsConfig([
  ...getColumnConfig([
    "checkbox",
    "序号",
    "供应商名称",
    "供应商等级",
    ["价格", { minWidth: 120 }], // 覆盖部分属性
  ]),
]);

// 方式2：单个获取
const seqColumn = getColumnConfig("序号");
const customColumn = getColumnConfig("序号", { minWidth: 80 }); // 带覆盖
```

### 表单配置工具

#### 注册表单配置

```typescript
// src/config/columnConfigs/forms.ts
import { formCol, registerFormConfigs } from "vue-admin-kit";

export function setupFormConfigs() {
  registerFormConfigs([
    // 基础字段
    formCol("供应商名称", {
      prop: "supplierName",
      type: "input",
      required: true,
      span: 12,
    }),
    formCol("供应商等级", {
      prop: "supplierGrade",
      type: "select",
      dictType: "supplier_grade",
      required: true,
      span: 12,
    }),

    // 带验证规则
    formCol("手机号", {
      prop: "phone",
      type: "input",
      span: 12,
      rules: [
        {
          pattern: /^1[3-9]\d{9}$/,
          message: "请输入正确的手机号",
          trigger: "blur",
        },
      ],
    }),
    formCol("邮箱", {
      prop: "email",
      type: "input",
      span: 12,
      rules: [{ type: "email", message: "请输入正确的邮箱", trigger: "blur" }],
    }),

    // 复杂配置（使用数组形式）
    [
      "供应商附件上传",
      {
        type: "uploadCard",
        prop: "ossIdList",
        uploadConfigList: [
          {
            label: "保险条款",
            required: true,
            accept: ".docx",
            bizType: "INSURANCE_CLAUSES",
          },
          {
            label: "合作协议",
            required: true,
            accept: ".pdf",
            bizType: "INSURANCE_CONTRACT",
          },
        ],
      },
    ],
  ]);
}
```

#### 使用 getFormConfig

```typescript
// 页面中使用
import { defineFormConfig, getFormConfig } from "vue-admin-kit";

// 方式1：批量获取（推荐）
const formConfig = defineFormConfig([
  ...getFormConfig([
    "供应商名称",
    "供应商等级",
    "手机号",
    ["邮箱", { required: true }], // 覆盖为必填
    "供应商附件上传",
  ]),
]);

// 方式2：单个获取
const nameConfig = getFormConfig("供应商名称");
const customConfig = getFormConfig("供应商名称", { span: 24 }); // 带覆盖
```

### 搜索配置工具

#### 注册搜索配置

```typescript
// src/config/columnConfigs/search.ts
import { searchCol, registerSearchConfigs } from "vue-admin-kit";

export function setupSearchConfigs() {
  registerSearchConfigs([
    // 输入框搜索
    searchCol("客户名称", { prop: "customerName", type: "input" }),

    // 下拉选择搜索
    searchCol("供应商等级搜索", {
      prop: "supplierGrade",
      type: "select",
      dictType: "supplier_grade",
    }),

    // 远程搜索
    searchCol("供应商名称搜索", {
      prop: "supplierName",
      type: "select",
      dictType: "supplier_name_list",
      filterable: true,
      remote: true,
      remoteParam: "name",
    }),

    // 带筛选的下拉
    searchCol("保险专员搜索", {
      prop: "insuranceCommissionerId",
      type: "select",
      dictType: "insurance_commissioner",
      filterable: true,
    }),
  ]);
}
```

#### 使用 getSearchConfig

```typescript
// 页面中使用
import { defineSearchConfig, getSearchConfig } from "vue-admin-kit";

// 方式1：批量获取（推荐）
const searchConfig = defineSearchConfig([
  ...getSearchConfig([
    "供应商名称搜索",
    "供应商简称搜索",
    "保险专员搜索",
    "供应商等级搜索",
  ]),
]);

// 方式2：单个获取
const nameSearch = getSearchConfig("供应商名称搜索");
const customSearch = getSearchConfig("供应商名称搜索", { span: 12 }); // 带覆盖
```

### 配置覆盖语法

三种配置工具都支持相同的覆盖语法：

```typescript
// 数组形式批量获取时，使用元组覆盖
getColumnConfig([
  "序号", // 直接使用
  ["客户名称", { minWidth: 500 }], // 覆盖 minWidth
  ["状态", { dictType: "other_status" }], // 覆盖 dictType
]);

// 单个获取时，第二个参数为覆盖配置
getFormConfig("手机号", { required: true, span: 24 });
getSearchConfig("客户名称", { placeholder: "请输入客户名称搜索" });
```

### 表格操作配置工具

```typescript
import {
  defineTableOperations,
  defineOperateColumns,
  showWhen,
  showWhenIn,
} from "vue-admin-kit";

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
import { showAll, showAny } from "vue-admin-kit";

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
} from "vue-admin-kit";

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
import { confirmAction } from "vue-admin-kit";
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
} from "vue-admin-kit";
import type { PageTemplateExposed } from "vue-admin-kit";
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

## 验证工具

提供常用的验证和类型判断函数。

```typescript
import {
  isPathMatch,
  isHttp,
  isExternal,
  validURL,
  validEmail,
  validPhone,
  validLowerCase,
  validUpperCase,
  validAlphabets,
  isString,
  isArray,
  isEmpty,
  isNotEmpty,
} from "vue-admin-kit";

// 路径匹配（支持通配符）
isPathMatch("/api/**", "/api/user/list"); // true
isPathMatch("/user/*", "/user/123"); // true

// URL 类型判断
isHttp("https://example.com"); // true
isExternal("mailto:test@example.com"); // true

// 格式验证
validURL("https://www.example.com"); // true
validEmail("test@example.com"); // true
validPhone("13812345678"); // true

// 类型判断
isString("hello"); // true
isArray([1, 2, 3]); // true
isEmpty(null); // true
isEmpty(""); // true
isEmpty([]); // true
isEmpty({}); // true
isNotEmpty("hello"); // true

// 响应处理工具
import { formatterRes, formatterListRes, checkRes } from "vue-admin-kit";

// 格式化通用响应（支持 {code, data} 和 [err, data] 两种格式）
const data = formatterRes(response);

// 格式化列表响应（自动提取 rows 和 total）
const { rows, total } = formatterListRes(response);

// 检查响应结果（自动处理错误提示）
if (checkRes(response, { logger: console })) {
  // 处理成功逻辑
}
```

## 对话框 Hook

简化对话框状态管理。

```typescript
import { useDialog } from "vue-admin-kit";

// 基础用法
const { visible, title, openDialog, closeDialog } = useDialog({
  title: "新增用户",
});

// 打开对话框
const handleAdd = () => {
  openDialog("新增用户");
};

// 编辑时打开（动态标题）
const handleEdit = (row: any) => {
  openDialog("编辑用户");
};

// 关闭对话框
const handleClose = () => {
  closeDialog();
};

// 切换显示状态
const { toggleDialog } = useDialog();
toggleDialog();

// 设置标题
const { setTitle } = useDialog();
setTitle("新标题");
```

```vue
<template>
  <el-dialog v-model="visible" :title="title">
    <!-- 对话框内容 -->
  </el-dialog>
</template>
```

### 多个对话框

```typescript
const addDialog = useDialog({ title: "新增" });
const editDialog = useDialog({ title: "编辑" });
const detailDialog = useDialog({ title: "详情" });

// 分别控制
addDialog.openDialog();
editDialog.openDialog("编辑用户");
detailDialog.closeDialog();
```

## DictTag 组件

字典标签渲染组件，根据字典选项自动渲染对应的标签或文本。

```vue
<script setup lang="ts">
import { DictTag, useDictOptions } from "vue-admin-kit";

// 获取字典选项
const statusOptions = useDictOptions("sys_status");
</script>

<template>
  <!-- 基础用法 -->
  <DictTag :options="statusOptions" :value="row.status" />

  <!-- 多值（数组） -->
  <DictTag :options="typeOptions" :value="['1', '2', '3']" />

  <!-- 多值（逗号分隔字符串） -->
  <DictTag :options="typeOptions" :value="'1,2,3'" separator="," />

  <!-- 不显示未匹配的值 -->
  <DictTag :options="statusOptions" :value="row.status" :showValue="false" />
</template>
```

### Props

| 属性        | 类型                        | 默认值 | 说明                 |
| ----------- | --------------------------- | ------ | -------------------- |
| `options`   | `DictDataOption[]`          | -      | 字典选项数组         |
| `value`     | `string \| number \| Array` | -      | 当前值               |
| `showValue` | `boolean`                   | `true` | 未匹配时是否显示原值 |
| `separator` | `string`                    | `,`    | 多值字符串的分隔符   |

## Descriptions 组件

数据展示组件，基于 Element Plus Descriptions 封装，支持字典、文件、富文本等多种展示类型。

### 基础用法

```vue
<script setup lang="ts">
import { ref } from "vue";
import { Descriptions, defineDescriptionsConfig } from "vue-admin-kit";

const config = defineDescriptionsConfig([
  {
    title: "基本信息",
    column: 3,
    children: [
      { label: "客户名称", value: "customerName" },
      { label: "联系电话", value: "phone" },
      { label: "状态", value: "status", dictType: "sys_status" },
    ],
  },
  {
    title: "附件信息",
    column: 2,
    children: [
      { label: "合同附件", value: "contractFiles", type: "file" },
      { label: "备注说明", value: "remark", type: "richText" },
    ],
  },
]);

const data = ref({
  customerName: "张三",
  phone: "13800138000",
  status: "1",
  contractFiles: [
    { url: "https://example.com/file.pdf", originalName: "合同.pdf" },
  ],
  remark: "<p>这是一段<strong>富文本</strong>内容</p>",
});
</script>

<template>
  <Descriptions :config="config" :data="data" />
</template>
```

### Props

| 属性     | 类型                         | 说明     |
| -------- | ---------------------------- | -------- |
| `config` | `DescriptionSectionConfig[]` | 配置数组 |
| `data`   | `Record<string, unknown>`    | 数据对象 |

### 配置项

#### DescriptionSectionConfig（分组配置）

| 属性         | 类型                            | 默认值    | 说明         |
| ------------ | ------------------------------- | --------- | ------------ |
| `title`      | `string`                        | -         | 分组标题     |
| `column`     | `number`                        | `3`       | 每行显示列数 |
| `children`   | `DescriptionItemConfig[]`       | -         | 子项配置     |
| `labelWidth` | `string`                        | `'200px'` | 标签宽度     |
| `width`      | `number`                        | `500`     | 内容宽度     |
| `align`      | `'left' \| 'center' \| 'right'` | `'left'`  | 内容对齐方式 |
| `labelAlign` | `'left' \| 'center' \| 'right'` | `'left'`  | 标签对齐方式 |
| `style`      | `Record<string, unknown>`       | -         | 自定义样式   |

#### DescriptionItemConfig（子项配置）

| 属性         | 类型                            | 说明                          |
| ------------ | ------------------------------- | ----------------------------- |
| `label`      | `string`                        | 标签文本                      |
| `value`      | `string`                        | 数据字段名                    |
| `span`       | `number`                        | 占用列数                      |
| `type`       | `'file' \| 'richText'`          | 展示类型                      |
| `dictType`   | `string`                        | 字典类型                      |
| `options`    | `DictDataOption[]`              | 自定义选项（优先于 dictType） |
| `format`     | `(value, row) => string`        | 自定义格式化函数              |
| `labelWidth` | `string`                        | 标签宽度（覆盖分组配置）      |
| `align`      | `'left' \| 'center' \| 'right'` | 内容对齐方式                  |
| `labelAlign` | `'left' \| 'center' \| 'right'` | 标签对齐方式                  |

### 展示类型

```typescript
const config = defineDescriptionsConfig([
  {
    title: "展示类型示例",
    column: 2,
    children: [
      // 普通文本
      { label: "名称", value: "name" },

      // 字典类型（自动转换为标签文本）
      { label: "状态", value: "status", dictType: "sys_status" },

      // 自定义选项
      {
        label: "类型",
        value: "type",
        options: [
          { label: "类型A", value: "a" },
          { label: "类型B", value: "b" },
        ],
      },

      // 文件类型（点击弹出文件列表）
      { label: "附件", value: "files", type: "file" },

      // 富文本类型（安全渲染 HTML）
      { label: "描述", value: "description", type: "richText" },

      // 自定义格式化
      {
        label: "金额",
        value: "amount",
        format: (val) => `¥${Number(val).toFixed(2)}`,
      },

      // 复杂格式化（访问整行数据）
      {
        label: "全名",
        value: "firstName",
        format: (val, row) => `${val} ${row.lastName}`,
      },
    ],
  },
]);
```

## 子组件导出

除了 PageTemplate 和 Table 主组件外，还导出以下子组件：

```typescript
import {
  // 弹窗组件
  FormDialog, // 表单弹窗
  DetailDialog, // 详情弹窗
  Drawer, // 抽屉组件
  FileListDialog, // 文件列表弹窗

  // 搜索组件
  SearchForm, // 搜索表单

  // 数据展示
  Descriptions, // 数据展示组件

  // 表单控件
  Input, // 输入框
  Textarea, // 多行输入
  Number, // 数字输入
  Select, // 下拉选择
  SelectChange, // 搜索选择
  Radio, // 单选
  Date, // 日期选择
  Time, // 时间选择
  Upload, // 文件上传
  UploadCard, // 卡片上传
  WangeEitor, // 富文本编辑器
  Line, // 分割线
  InputGroup, // 输入组
  AddableInputGroup, // 可增删输入组
  SafeHtml, // 安全 HTML 渲染

  // 辅助组件
  DictHelper, // 字典辅助组件
  DictTag, // 字典标签组件
} from "vue-admin-kit";
```

## 文件工具

### 文件下载

```typescript
import { downloadFile } from "vue-admin-kit";

// 下载模板
await downloadFile(api.downloadTemplate, "导入模板");
// 下载文件名：导入模板_2025-12-10_14-30.xlsx

// 带参数的下载
await downloadFile(() => api.exportUsers({ status: "1" }), "用户列表", "xlsx");

// 下载 PDF
await downloadFile(() => api.downloadContract(id), "合同文件", "pdf");

// 下载 ZIP
await downloadFile(() => api.downloadBatch(ids), "批量下载", "zip");
```

### Excel 文件选择

```typescript
import { handleFileChangeExcel } from "vue-admin-kit";

// 打开文件选择对话框，选择 Excel 文件
const file = await handleFileChangeExcel();

if (file) {
  // 处理文件
  const formData = new FormData();
  formData.append("file", file);
  await importApi(formData);
}
```

## 权限指令

提供 `v-hasPermi` 和 `v-hasRole` 指令，用于控制元素的显示/隐藏。

### 配置权限数据源

```typescript
// src/config/pageTemplate/index.ts
import { configurePermissionDirective } from "vue-admin-kit";
import { useUserStore } from "@/store/modules/user";

export function setupPageTemplateConfig() {
  // 配置权限指令数据源
  configurePermissionDirective({
    getPermissions: () => useUserStore().permissions,
    getRoles: () => useUserStore().roles,
    superPermission: "*:*:*", // 超级管理员权限标识
    superRoles: ["superadmin", "admin"], // 超级管理员角色
  });
}
```

### 注册指令

```typescript
// src/directive/index.ts
import { registerPermissionDirectives } from "vue-admin-kit";
import { App } from "vue";

export default (app: App) => {
  // 注册 v-hasPermi 和 v-hasRole 指令
  registerPermissionDirectives(app);
};
```

### 使用指令

```vue
<template>
  <!-- 权限控制 -->
  <el-button v-hasPermi="['system:user:add']">新增</el-button>
  <el-button v-hasPermi="['system:user:edit', 'system:user:update']">
    编辑
  </el-button>

  <!-- 角色控制 -->
  <el-button v-hasRole="['admin']">管理员操作</el-button>
  <el-button v-hasRole="['admin', 'editor']">编辑内容</el-button>
</template>
```

### 编程式权限检查

```typescript
import { hasPermission, hasRole } from "vue-admin-kit";

// 检查权限
if (hasPermission(["system:user:add"])) {
  // 有权限
}

// 检查角色
if (hasRole(["admin"])) {
  // 是管理员
}
```

## 表格高度管理

### 高度计算配置

在 `setupPageTemplate` 中配置 `calculateHeight` 函数，用于计算表格高度。

```typescript
setupPageTemplate({
  dependencies: {
    // formHeight: 搜索表单高度
    // otherHeight: Table 组件传入的额外高度偏移（用于特殊页面布局）
    calculateHeight: (formHeight, otherHeight = 0) => {
      const navbarHeight = 50;
      const tagsHeight = 34;
      const padding = 16;
      const paginationHeight = 56;

      return (
        window.innerHeight -
        navbarHeight -
        tagsHeight -
        padding -
        formHeight -
        otherHeight -
        paginationHeight
      );
    },
  },
});
```

### Table 组件 otherHeight 属性

当页面有额外的固定高度元素（如 Tab 栏、统计卡片等）时，可以通过 `otherHeight` 属性传入额外的高度偏移。

```vue
<template>
  <!-- 页面有额外的 Tab 栏，高度 40px -->
  <div class="tab-bar" style="height: 40px">...</div>

  <PageTemplate>
    <template #table>
      <!-- 传入额外高度偏移 -->
      <Table :otherHeight="40" />
    </template>
  </PageTemplate>
</template>
```

### 高度事件发射器

用于在表格高度变化时触发更新。

```typescript
import { useTableHeightEmitter } from "vue-admin-kit";

// 在组件中使用
const emit = defineEmits(["setTableHeight"]);
const { emitSetTableHeight } = useTableHeightEmitter(emit);

// 手动触发高度更新
emitSetTableHeight();
```

## 类型导出

```typescript
import type {
  // 配置类型
  SearchConfigItem,
  FormConfigItem,
  FormDialogConfigItem,
  ColumnConfigItem,
  PermissionConfig,
  ConfigOptions,

  // 组件类型
  SelectComponentDictType,
  SelectType,
  RadioComponentDictType,
  UploadComponent,
  SelectChange as SelectChangeConfig,
  BaseConfigItem,

  // 表格类型
  TableColumn,
  OperateColumn,
  TableOptions,
  VxeGridType,
  pageDataType,

  // 配置类型
  PageTemplateConfig,
  PageTemplateExposed,

  // 字典类型
  DictAdapterConfig,
  DictDataOption,

  // 标签类型
  TagItem,
  TagData,
  TagConfig,

  // 权限类型
  PermissionGetter,
  RoleGetter,
  PermissionDirectiveConfig,

  // Hook 类型
  UseDialogOptions,
  UseDialogReturn,
  ConfirmOptions,
} from "vue-admin-kit";
```

## 最近更新

### v1.0.2 (2025-12-18)

- **新特性**：
  - **标签列渲染**：新增 `tags` 配置，支持在表格单元格内容后追加显示标签数组。
    - 支持字符串数组、对象数组、单字符串三种数据格式
    - 支持 `typeMap` 按标签文本映射类型样式
    - 支持 `propsMap` 按标签文本映射完整 Tag 属性
    - 支持 `max` 限制显示数量，超出显示 "+N" 省略提示
    - 继承 Element Plus Tag 所有属性作为默认值
- **类型导出**：
  - 新增 `TagItem`、`TagData`、`TagConfig` 类型导出

### v1.0.1 (2025-12-15)

- **架构优化与清理**：
  - 移除了未使用的 `tableWidth.ts`、`asyncComponentMap.ts` 以及相关 `lazy.ts` 文件，精简了代码库。
  - 将 `defaultOssApi` 实现从类型定义文件中分离，移至 `src/shared/utils/oss.ts`，提升了类型定义的纯粹性。
  - 优化依赖管理，移除不必要的打包依赖，显著减小包体积。
  - 项目结构重构，迁移至 ESLint Flat 配置。
  - 集成 Vitest 单元测试框架与 GitLab CI 自动化流程。
- **类型系统改进**：
  - 修正了 `PageTemplateExposed` 接口中 `importFile` 方法的类型签名，使其与实际实现保持一致，解决了构建错误。
  - 移除了 `PageTemplate/index.vue` 中重复的接口定义。
- **性能优化**：
  - 将 `src/shared/utils/validate.ts` 中的正则表达式提升为模块级常量，避免了重复创建，提升了验证函数的性能。
- **组件增强**：
  - 导出了 `DictTag` 组件，提供了更灵活的字典标签使用方式。
- **新特性**：
  - **Hook 增强**：新增 `useDialog` 用于简化弹窗管理。
  - **权限控制**：新增 `v-hasPermi` 和 `v-hasRole` 指令及编程式检查。
  - **工具库**：新增 `validURL`、`isPathMatch` 等验证工具及操作辅助函数。
- **文档更新**：
  - 补充了 `useTableHeight`、`formatterRes` 和 `checkRes` 等工具的使用文档。
  - 完善配置工具函数文档。
  - 补充核心功能使用说明。

## License

MIT
