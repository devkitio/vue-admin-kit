# Design Document

## Overview

本设计文档描述 vue-admin-kit 文档重构的技术方案。主要目标是消除文档重复、优化分组结构、完善链接导航，并确保文档与代码保持一致。

## Architecture

### 文档结构设计

```
docs/
├── api/                        # API 参考文档
│   ├── exports.md              # 导出清单（重构重点）
│   ├── hooks.md                # Hooks 详细文档
│   ├── types.md                # 类型定义文档
│   └── utils.md                # 工具函数文档
├── components/                 # 组件文档
│   ├── page-template.md        # PageTemplate 主组件
│   ├── table.md                # Table 组件
│   ├── form-controls.md        # 表单控件详解（唯一来源）
│   ├── sub-components.md       # 子组件概览（去重后）
│   └── ...                     # 其他组件文档
└── guide/                      # 使用指南
```

### 文档职责划分

| 文档                | 职责         | 内容范围                           |
| ------------------- | ------------ | ---------------------------------- |
| `exports.md`        | 导出清单索引 | 列出所有导出项，提供链接跳转       |
| `sub-components.md` | 组件概览     | 组件列表、导入方式、弹窗组件详解   |
| `form-controls.md`  | 表单控件详解 | 所有表单控件的完整文档（唯一来源） |
| `hooks.md`          | Hooks 详解   | 所有 Hooks 的完整文档              |
| `utils.md`          | 工具函数详解 | 所有工具函数的完整文档             |
| `types.md`          | 类型定义详解 | 所有公开类型的完整文档             |

## Components and Interfaces

### exports.md 重构设计

#### 新分组结构

```markdown
# 导出清单

## 组件

### 核心组件

### 弹窗组件

### 表单控件

### 辅助组件

## Hooks

### 状态管理

### 字典相关

### 表格相关

### 其他

## 工具函数

### 配置定义函数

### 列配置工具

### 表单配置工具

### 搜索配置工具

### 条件显示函数

### 操作辅助工具

### 响应处理工具

### 验证工具

### 文件工具

### 权限工具

### 字典管理

## 全局配置

## 类型导出

### 配置类型

### 组件类型

### Hook 类型

### 字典类型

### API 类型
```

#### 链接规范

- 有独立文档页面的项目：链接到对应页面
- 有详细章节的项目：链接到对应章节锚点
- 无详细文档的项目：保持纯文本

### sub-components.md 重构设计

#### 保留内容

- 组件分类列表（表格形式）
- 导入方式示例代码
- 弹窗组件详解（FormDialog、DetailDialog、Drawer、FileListDialog）
- 工具函数说明（downloadFile、useTableHeightEmitter）

#### 删除内容

- "表单控件详解"整个章节（与 form-controls.md 重复）

#### 新增内容

- 表单控件列表中添加"详见"链接指向 form-controls.md

## Data Models

### 链接映射表

| 导出项              | 链接目标                                  |
| ------------------- | ----------------------------------------- |
| `PageTemplate`      | `../components/page-template.md`          |
| `Table`             | `../components/table.md`                  |
| `FormDialog`        | `../components/form-dialog.md`            |
| `DetailDialog`      | `../components/detail-dialog.md`          |
| `Drawer`            | `../components/drawer.md`                 |
| `SearchForm`        | `../components/search-form.md`            |
| `Descriptions`      | `../components/descriptions.md`           |
| `DictTag`           | `../components/dict-tag.md`               |
| `Upload/UploadCard` | `../components/upload.md`                 |
| `WangeEitor`        | `../components/editor.md`                 |
| `AddableInputGroup` | `../components/addable-input-group.md`    |
| 其他表单控件        | `../components/form-controls.md#对应章节` |
| `useState`          | `./hooks.md#usestate`                     |
| `useDialog`         | `./hooks.md#usedialog`                    |
| `useDict` 系列      | `./hooks.md#usedict`                      |
| `useTableHeight`    | `./hooks.md#usetableheight`               |
| 工具函数            | `./utils.md#对应章节`                     |
| 类型定义            | `./types.md#对应章节`                     |

### 代码导出验证清单

根据 `src/index.ts` 分析，需要验证以下导出项在文档中的存在性：

#### 组件导出（24 个）

- PageTemplate, FormDialog, DetailDialog, Drawer, FileListDialog
- SearchForm, Table, Descriptions
- AddableInputGroup, Date, Input, InputGroup, Line, Number
- Radio, SafeHtml, Select, SelectChange, Textarea, Time
- Upload, UploadCard, WangeEitor, DictHelper, DictTag

#### Hooks 导出（16 个）

- useState, useDialog, usePackageAppConfig
- useDict, useDictReactive, useDictLabel, useDictOptions, useDictTagType
- useTableHeight, useTableHeightEmitter, useConfirmAction

#### 工具函数导出（50+个）

- 配置定义：defineSearchConfig, defineFormConfig, defineColumnsConfig 等
- 列配置：col, getColumnConfig, withUnit, registerColumnConfig 等
- 表单配置：formCol, getFormConfig, registerFormConfig 等
- 搜索配置：searchCol, getSearchConfig, registerSearchConfig 等
- 条件显示：showWhen, showWhenIn, showAll, showAny
- 操作辅助：confirmAction, createStatusToggle
- 响应处理：formatterRes, formatterListRes, checkRes
- 验证工具：isPathMatch, isHttp, validURL, validEmail 等
- 文件工具：downloadFile, handleFileChangeExcel
- 权限工具：vHasPermi, vHasRole, hasPermission, hasRole 等
- 字典管理：DictManager, getDictManager, getDictLabel 等

#### 类型导出（40+个）

- 配置类型：PageTemplateConfig, SearchConfigItem, FormConfigItem 等
- Hook 类型：UseDialogOptions, UseStateOptions 等
- 组件类型：TableColumn, OperateColumn, pageDataType 等
- 字典类型：DictDataOption, DictAdapterConfig 等

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

由于本任务是文档重构，主要涉及 Markdown 文件的编辑，大部分验收标准需要人工审查。以下是可以自动化验证的属性：

### Property 1: 导出清单完整性

_For any_ 导出项在 `src/index.ts` 中被导出，该导出项 SHALL 在 `docs/api/exports.md` 中有对应的记录。

**Validates: Requirements 7.1**

### Property 2: 导出清单准确性

_For any_ 导出项在 `docs/api/exports.md` 中被列出，该导出项 SHALL 在 `src/index.ts` 中实际被导出。

**Validates: Requirements 7.2**

### Property 3: 链接有效性

_For any_ Markdown 链接在文档中出现，该链接的目标文件或锚点 SHALL 存在。

**Validates: Requirements 6.4**

## Error Handling

### 文档编辑错误处理

1. **链接目标不存在**：在添加链接前，先确认目标文件和锚点存在
2. **内容遗漏**：使用代码导出清单作为检查基准，确保不遗漏任何导出项
3. **格式不一致**：遵循现有文档的格式规范，保持一致性

### 代码验证错误处理

1. **导出项变更**：如发现代码与文档不一致，以代码为准更新文档
2. **类型定义变更**：如发现类型定义与文档描述不一致，更新文档描述

## Testing Strategy

### 人工审查

由于本任务主要是文档编辑，大部分验证需要人工审查：

1. **内容审查**：确认重复内容已删除，链接已添加
2. **结构审查**：确认分组合理，层级清晰
3. **链接测试**：点击所有链接确认可正常跳转

### 自动化验证（可选）

可以编写脚本进行以下验证：

1. **导出一致性检查**：对比 `src/index.ts` 导出和 `exports.md` 列表
2. **死链接检查**：验证所有 Markdown 链接目标存在
3. **锚点检查**：验证所有锚点链接目标章节存在

### 验证步骤

1. 完成文档修改后，手动检查 sub-components.md 不再包含表单控件详解
2. 检查 exports.md 中所有有详细文档的项目都有链接
3. 对比 src/index.ts 导出列表和 exports.md 列表，确保一致
4. 点击抽样链接验证跳转正确
