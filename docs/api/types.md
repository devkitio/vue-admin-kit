# 类型定义参考

vue-admin-kit 提供了完整的 TypeScript 类型支持，所有公开类型都集中在 `src/types` 目录下管理。

## 类型文件结构

```
src/types/
├── index.ts      # 统一导出入口
├── base.ts       # 基础类型（不依赖其他模块）
├── component.ts  # 组件配置类型
├── table.ts      # Table 组件类型
├── dict.ts       # 字典相关类型
├── api.ts        # API 接口类型
├── useState.ts   # useState Hook 类型
├── config.ts     # 全局配置类型
├── hooks.ts      # Hook 相关类型
├── directive.ts  # 指令相关类型
└── exposed.ts    # 组件暴露方法类型
```

## 导入方式

```typescript
// 从主入口导入（推荐）
import type {
  PageTemplateConfig,
  SearchConfigItem,
  FormConfigItem,
  ColumnConfigItem,
  DictDataOption,
} from "vue-admin-kit";

// 或从 types 子路径导入
import type { SearchConfigItem } from "vue-admin-kit/types";
```

## 类型分类

### 基础类型 (base.ts)

| 类型名                  | 说明                  |
| ----------------------- | --------------------- |
| `ElTagType`             | Element Plus Tag 类型 |
| `DictDataOption`        | 字典数据选项          |
| `ConfigOptions`         | 配置选项              |
| `OperateColumnBase`     | 操作按钮基础配置      |
| `OperateColumnDropdown` | 下拉分组操作按钮      |
| `OperateColumn`         | 操作按钮配置          |
| `TableColumn`           | 表格列配置            |
| `TableOptions`          | 表格选项配置          |
| `VxeGridType`           | VXE-Grid 扩展类型     |

### 组件配置类型 (component.ts)

| 类型名                    | 说明                     |
| ------------------------- | ------------------------ |
| `ComponentBase`           | 基础组件通用配置         |
| `InputComponent`          | 输入框组件配置           |
| `NumberComponent`         | 数字输入组件配置         |
| `SelectComponentOptions`  | 下拉选择（直接 options） |
| `SelectComponentDictType` | 下拉选择（字典类型）     |
| `SelectType`              | 下拉选择类型联合         |
| `DateComponent`           | 日期组件配置             |
| `TimeComponent`           | 时间组件配置             |
| `RadioComponentOptions`   | 单选（直接 options）     |
| `RadioComponentDictType`  | 单选（字典类型）         |
| `UploadComponent`         | 上传组件配置             |
| `EditorComponent`         | 富文本编辑器配置         |
| `LineComponent`           | 分割线组件配置           |
| `AddableInputGroup`       | 可增删输入组配置         |
| `InputGroup`              | 简单输入组配置           |
| `SelectChange`            | 选择变更组件配置         |
| `PermissionConfig`        | 权限配置                 |
| `BaseConfigItem`          | 基础配置项联合类型       |
| `SearchConfigItem`        | 搜索表单配置项           |
| `FormConfigItem`          | 表单配置项               |
| `FormDialogConfigItem`    | 表单对话框配置项         |
| `ColumnConfigItem`        | 列配置项                 |

### Table 组件类型 (table.ts)

| 类型名         | 说明               |
| -------------- | ------------------ |
| `pageDataType` | 页面级共享数据类型 |

### 字典相关类型 (dict.ts)

| 类型名              | 说明             |
| ------------------- | ---------------- |
| `DictLoadOptions`   | 字典加载选项     |
| `DictLoadResult`    | 字典加载结果     |
| `DictStoreState`    | 字典存储状态     |
| `DictStoreStats`    | 字典存储统计信息 |
| `DictConfig`        | 字典配置         |
| `DictAdapterConfig` | 字典适配器配置   |
| `DictApiMap`        | 字典适配器映射   |
| `DictTypeConstants` | 字典类型常量     |

### API 相关类型 (api.ts)

| 类型名                 | 说明                      |
| ---------------------- | ------------------------- |
| `ApiResponse`          | 通用 API 响应类型         |
| `OssUploadResult`      | OSS 文件上传结果          |
| `OssApi`               | OSS 文件操作 API 接口     |
| `ComponentLibraryApis` | 组件库所需的完整 API 配置 |

### useState Hook 类型 (useState.ts)

| 类型名                   | 说明                    |
| ------------------------ | ----------------------- |
| `Logger`                 | 日志器类型              |
| `UseStateLogger`         | useState 日志器类型别名 |
| `UseStateErrorContext`   | 错误回调上下文          |
| `UseStateSuccessContext` | 成功回调上下文          |
| `UseStateHandlers`       | 请求处理器              |
| `WrappedConfig`          | 包装后的配置类型        |
| `MaybeConfig`            | 可能是包装的配置类型    |
| `UseStateOptions`        | useState 配置选项       |
| `CheckResOptions`        | 响应检查选项            |

### 全局配置类型 (config.ts)

| 类型名                     | 说明                  |
| -------------------------- | --------------------- |
| `PageTemplateDependencies` | 依赖注入配置          |
| `PageTemplateDictOptions`  | 字典配置选项          |
| `FormItemSizeType`         | 表单项尺寸类型        |
| `PageTemplateUIOptions`    | UI 配置选项           |
| `PageTemplateConfig`       | PageTemplate 配置接口 |
| `InternalConfig`           | 内部配置接口          |

### Hook 相关类型 (hooks.ts)

| 类型名             | 说明               |
| ------------------ | ------------------ |
| `UseDialogOptions` | useDialog 配置选项 |
| `UseDialogReturn`  | useDialog 返回值   |
| `ConfirmOptions`   | 确认弹窗配置选项   |

### 指令相关类型 (directive.ts)

| 类型名                      | 说明             |
| --------------------------- | ---------------- |
| `PermissionGetter`          | 权限获取函数类型 |
| `RoleGetter`                | 角色获取函数类型 |
| `PermissionDirectiveConfig` | 权限指令配置     |

### 组件暴露类型 (exposed.ts)

| 类型名                | 说明                            |
| --------------------- | ------------------------------- |
| `PageTemplateExposed` | PageTemplate 组件暴露的实例方法 |

## 常用类型示例

### SearchConfigItem

```typescript
import type { SearchConfigItem } from "vue-admin-kit";

const searchConfig: SearchConfigItem[] = [
  {
    type: "input",
    prop: "name",
    label: "名称",
    placeholder: "请输入名称",
  },
  {
    type: "select",
    prop: "status",
    label: "状态",
    dictType: "sys_status",
  },
  {
    type: "date",
    prop: "createTime",
    label: "创建时间",
    dateType: "daterange",
  },
];
```

### FormConfigItem

```typescript
import type { FormConfigItem } from "vue-admin-kit";

const formConfig: FormConfigItem[] = [
  {
    type: "input",
    prop: "name",
    label: "名称",
    required: true,
    placeholder: "请输入名称",
  },
  {
    type: "select",
    prop: "status",
    label: "状态",
    dictType: "sys_status",
    defaultValue: "1",
  },
  {
    type: "textarea",
    prop: "remark",
    label: "备注",
    rows: 3,
    span: 24,
  },
];
```

### ColumnConfigItem

```typescript
import type { ColumnConfigItem } from "vue-admin-kit";

const columnsConfig: ColumnConfigItem[] = [
  { field: "id", title: "ID", width: 80 },
  { field: "name", title: "名称", minWidth: 120 },
  {
    field: "status",
    title: "状态",
    width: 100,
    dictType: "sys_status",
    displayType: "tag",
  },
  { field: "createTime", title: "创建时间", width: 180 },
];
```

### PageTemplateExposed

```typescript
import type { PageTemplateExposed } from "vue-admin-kit";
import { ref } from "vue";

const pageTemplateRef = ref<PageTemplateExposed>();

// 调用暴露的方法
pageTemplateRef.value?.handleAdd();
pageTemplateRef.value?.handleEdit(row);
pageTemplateRef.value?.handleDelete([id]);
pageTemplateRef.value?.handleSearch();
```

### DictDataOption

```typescript
import type { DictDataOption } from "vue-admin-kit";

const options: DictDataOption[] = [
  { label: "正常", value: "1", elTagType: "success" },
  { label: "禁用", value: "0", elTagType: "danger" },
];
```
