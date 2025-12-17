# 导出规范

## 入口文件结构

`src/index.ts` 是包的主入口，按以下顺序组织导出：

```typescript
// 1. 样式导入
import "virtual:uno.css";

// 2. 组件导出
export { PageTemplate, Table, FormDialog, ... } from "./components";

// 3. Hooks 导出
export { useState, useDialog, useDict, ... } from "./hooks";

// 4. 工具函数导出
export { defineSearchConfig, col, getColumnConfig, ... } from "./utils";

// 5. 类型导出（使用 export type）
export type { SearchConfigItem, FormConfigItem, ... } from "./types";

// 6. 默认导出（Vue 插件安装函数）
export default { install(app) { ... } };

// 7. 初始化函数
export { setupPageTemplate } from "./config";
```

## 类型导出规则

### 统一从 types 模块导出

所有公开类型在 `src/types/index.ts` 集中导出：

```typescript
// src/types/index.ts
export type { SearchConfigItem, FormConfigItem } from "./component";
export type { UseDialogOptions, UseDialogReturn } from "./hooks";
export type { DictDataOption, DictConfig } from "./dict";
```

### 使用 `export type` 语法

```typescript
// 正确
export type { SomeType } from "./types";

// 避免（可能导致运行时问题）
export { SomeType } from "./types";
```

## 模块内部导出

### 组件模块 index.ts

```typescript
// src/components/PageTemplate/index.ts

// 默认导出主组件
export { default as PageTemplate } from "./index.vue";

// 命名导出子组件
export { default as FormDialog } from "./components/dialogs/FormDialog.vue";

// 导出工具函数
export { downloadFile } from "./utils/downloadFile";

// 导出类型
export type { SearchConfigItem } from "@/types";
```

### 共享模块 index.ts

```typescript
// src/shared/index.ts

// 导出类型
export type { DictDataOption, ... } from "@/types";

// 导出核心功能
export { DictManager, getDictManager } from "./utils/DictManager";

// 导出 Hooks
export { useDict, useDictLabel, ... } from "./hooks/useDict";

// 导出指令
export { vHasPermi, vHasRole } from "./directives";
```

## 路径别名

使用 `@/` 指向 `src/` 目录：

```typescript
import { SomeType } from "@/types";
import { useDialog } from "@/shared/hooks/useDialog";
```
