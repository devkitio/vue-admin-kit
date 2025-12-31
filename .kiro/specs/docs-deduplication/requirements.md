# Requirements Document

## Introduction

本文档定义了 vue-admin-kit 文档重构的需求。当前文档存在以下问题：

1. `sub-components.md` 和 `form-controls.md` 之间存在大量重复的表单控件使用示例
2. 导出清单页面的分组类目不够清晰，需要优化
3. 部分函数和类型缺少详情链接，用户无法快速跳转到详细文档

需要重构文档结构，消除重复内容，优化分组，完善链接，提升文档的可用性和可维护性。

## Glossary

- **Sub_Components_Page**: `docs/components/sub-components.md` 子组件导出页面
- **Form_Controls_Page**: `docs/components/form-controls.md` 表单控件详解页面
- **Exports_Page**: `docs/api/exports.md` 导出清单页面
- **Form_Control**: 表单控件组件，如 Input、Select、Date 等
- **Detail_Link**: 指向详细文档的可点击链接

## Requirements

### Requirement 1: 消除表单控件文档重复

**User Story:** As a 文档维护者, I want to 消除 sub-components.md 和 form-controls.md 之间的重复内容, so that 文档更易于维护且信息一致。

#### Acceptance Criteria

1. WHEN 用户查看 Sub_Components_Page THEN THE Sub_Components_Page SHALL 只包含组件列表概览，不包含详细的表单控件使用示例
2. WHEN Sub_Components_Page 提及表单控件 THEN THE Sub_Components_Page SHALL 提供指向 Form_Controls_Page 的链接
3. THE Form_Controls_Page SHALL 作为表单控件的唯一详细文档来源

### Requirement 2: 保持子组件页面的组件概览功能

**User Story:** As a 开发者, I want to 在子组件页面快速了解所有可用组件, so that 我能快速找到需要的组件。

#### Acceptance Criteria

1. THE Sub_Components_Page SHALL 保留所有组件的分类列表（布局组件、弹窗组件、搜索组件、表单控件、辅助组件）
2. THE Sub_Components_Page SHALL 保留导入方式示例代码
3. WHEN 列出表单控件 THEN THE Sub_Components_Page SHALL 提供简短的一句话说明和指向详细文档的链接

### Requirement 3: 保留弹窗组件和工具函数的详细文档

**User Story:** As a 开发者, I want to 在子组件页面查看弹窗组件和工具函数的使用示例, so that 我能快速上手使用这些组件。

#### Acceptance Criteria

1. THE Sub_Components_Page SHALL 保留弹窗组件详解部分（FormDialog、DetailDialog、Drawer、FileListDialog）
2. THE Sub_Components_Page SHALL 保留工具函数部分（downloadFile、useTableHeightEmitter）
3. IF 弹窗组件有独立的详细文档页面 THEN THE Sub_Components_Page SHALL 提供链接引用

### Requirement 4: 优化导出清单页面的分组类目

**User Story:** As a 开发者, I want to 在导出清单页面看到清晰的分组类目, so that 我能快速定位需要的导出项。

#### Acceptance Criteria

1. THE Exports_Page SHALL 按功能领域对导出项进行合理分组
2. THE Exports_Page SHALL 使用清晰的标题层级区分不同类目
3. WHEN 分组内容过多 THEN THE Exports_Page SHALL 考虑拆分为子分组
4. THE Exports_Page SHALL 确保每个分组的命名准确反映其内容

### Requirement 5: 完善函数和类型的详情链接

**User Story:** As a 开发者, I want to 点击导出清单中的函数或类型名称就能跳转到详细文档, so that 我能快速了解其用法和参数。

#### Acceptance Criteria

1. WHEN 函数有详细文档 THEN THE Exports_Page SHALL 为该函数名添加可点击的 Detail_Link
2. WHEN 类型有详细文档 THEN THE Exports_Page SHALL 为该类型名添加可点击的 Detail_Link
3. THE Detail_Link SHALL 跳转到对应的详细文档章节
4. IF 函数或类型没有详细文档 THEN THE Exports_Page SHALL 保持纯文本显示（不添加链接）

### Requirement 6: 确保所有链接正确可用

**User Story:** As a 开发者, I want to 点击文档中的任何链接都能正确跳转, so that 我不会遇到死链接。

#### Acceptance Criteria

1. THE Exports_Page SHALL 保持所有表单控件链接指向 Form_Controls_Page 的对应章节
2. THE Exports_Page SHALL 保持辅助组件链接指向 Sub_Components_Page 的对应章节
3. WHEN 用户点击导出清单中的链接 THEN THE System SHALL 跳转到正确的文档位置
4. THE System SHALL 不存在指向不存在页面或章节的死链接

### Requirement 7: 确保文档内容与代码完全一致

**User Story:** As a 开发者, I want to 文档中描述的所有内容与实际代码保持一致, so that 我按照文档使用时不会遇到与实际行为不符的情况。

#### Acceptance Criteria

1. THE Exports_Page SHALL 列出 `src/index.ts` 中实际导出的所有组件、函数、类型
2. THE Exports_Page SHALL 不包含代码中未实际导出的项目
3. WHEN 文档描述组件的 Props THEN THE Props 列表 SHALL 与代码中的 Props 定义一致
4. WHEN 文档描述函数的参数和返回值 THEN THE 描述 SHALL 与代码中的类型定义一致
5. WHEN 文档描述类型的字段 THEN THE 字段列表 SHALL 与代码中的类型定义一致
6. WHEN 文档提供使用示例 THEN THE 示例代码 SHALL 能够正确运行且符合当前 API
7. THE 文档中描述的默认值 SHALL 与代码中的实际默认值一致
