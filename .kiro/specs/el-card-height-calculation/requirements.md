# Requirements Document

## Introduction

本需求文档描述了修复 PageTemplate 组件中 el-card 组件高度计算问题的功能。当搜索区域或表格区域使用 `el-card` 组件包裹时，el-card 的 padding、border 等额外高度没有被计入表格高度计算，导致页面出现不必要的滚动条。

## Glossary

- **PageTemplate**: 核心 CRUD 页面模板组件，集成搜索、表格、表单、详情功能
- **useTableHeight**: 表格高度管理 Hook，负责计算和管理表格的自适应高度
- **el-card**: Element Plus 的卡片组件，具有 padding 和 border 样式
- **searchCard**: UI 配置项，控制搜索区域是否使用 el-card 包裹
- **tableCard**: UI 配置项，控制表格区域是否使用 el-card 包裹
- **calculateHeight**: 用户提供的高度计算函数，用于计算表格可用高度

## Requirements

### Requirement 1: 搜索区域 el-card 高度计算

**User Story:** 作为开发者，我希望当搜索区域使用 el-card 包裹时，表格高度能正确减去 el-card 的额外高度，以避免页面出现滚动条。

#### Acceptance Criteria

1. WHEN 搜索区域配置 `searchCard: true` 时，THE useTableHeight Hook SHALL 在计算 formHeight 时包含 el-card 的 padding 和 border 高度
2. WHEN 搜索区域配置 `searchCard: false` 或未配置时，THE useTableHeight Hook SHALL 保持现有的高度计算逻辑不变
3. THE useTableHeight Hook SHALL 通过获取实际 DOM 元素的 offsetHeight 来计算包含 el-card 的完整高度

### Requirement 2: 表格区域 el-card 高度计算

**User Story:** 作为开发者，我希望当表格区域使用 el-card 包裹时，表格高度能正确减去 el-card 的 padding 高度，以避免页面出现滚动条。

#### Acceptance Criteria

1. WHEN 表格区域配置 `tableCard: true` 时，THE useTableHeight Hook SHALL 在计算表格高度时减去 el-card 的 padding 高度
2. WHEN 表格区域配置 `tableCard: false` 或未配置时，THE useTableHeight Hook SHALL 保持现有的高度计算逻辑不变
3. THE useTableHeight Hook SHALL 提供配置选项让用户指定 tableCard 的额外高度偏移量

### Requirement 3: 动态高度更新

**User Story:** 作为开发者，我希望当 el-card 配置动态变化时，表格高度能自动重新计算。

#### Acceptance Criteria

1. WHEN searchCard 配置从 false 变为 true 时，THE useTableHeight Hook SHALL 自动重新计算表格高度
2. WHEN searchCard 配置从 true 变为 false 时，THE useTableHeight Hook SHALL 自动重新计算表格高度
3. WHEN tableCard 配置发生变化时，THE useTableHeight Hook SHALL 自动重新计算表格高度

### Requirement 4: 兼容性保持

**User Story:** 作为开发者，我希望修复不会影响现有不使用 el-card 的页面。

#### Acceptance Criteria

1. WHEN 页面未配置 searchCard 和 tableCard 时，THE useTableHeight Hook SHALL 保持与修复前完全相同的行为
2. THE useTableHeight Hook SHALL 保持现有的 API 接口不变
3. THE useTableHeight Hook SHALL 保持现有的 otherHeight 配置选项功能不变

### Requirement 5: otherHeight 参数传递

**User Story:** 作为开发者，我希望能够通过 PageTemplate 或 Table 组件配置 otherHeight 参数，以便在高度计算中补偿额外的 UI 元素高度。

#### Acceptance Criteria

1. WHEN 用户在 pageData.tableOptions 中配置 otherHeight 时，THE PageTemplate 组件 SHALL 将该值传递给 useTableHeight Hook
2. WHEN otherHeight 配置为数值时，THE useTableHeight Hook SHALL 将该值传递给 calculateHeight 函数
3. WHEN otherHeight 配置为函数时，THE useTableHeight Hook SHALL 调用该函数并将返回值传递给 calculateHeight 函数
4. THE Table 组件 SHALL 移除未使用的 otherHeight prop，避免混淆
5. WHEN otherHeight 未配置时，THE useTableHeight Hook SHALL 使用默认值 0
