# Changelog

所有重要的项目更改都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)，
并遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### 计划中

- 添加 E2E 测试
- 支持主题定制
- 支持国际化配置
- 提供 unplugin-vue-components 配置

---

## [1.0.4] - 2025-12-31

### ✨ 新增

- **tableOptions.otherHeight 配置**: 支持通过 `tableOptions.otherHeight` 配置额外高度偏移
  - 支持数值类型: `otherHeight: 40`
  - 支持函数类型（响应式）: `otherHeight: () => tabHeight.value`
  - 用于补偿页面中 Tab 栏、统计卡片等额外固定高度元素
- **useTableHeight 新增 `tableCardPadding` 配置**: 用于指定表格区域 el-card 的 padding 高度
- **`tableCardPadding` 支持全局和页面级配置**: 可在 `setupPageTemplate.ui` 中全局配置，也可在 `useState.ui` 中页面级配置
- **新增 `isElementVisible` 工具函数**: 用于检查 DOM 元素是否可见，支持 v-show 和 keep-alive 场景

### 🐛 修复

- **表格高度自适应失效**: 修复窗口大小变化和显示/隐藏搜索栏时表格高度自适应失效的问题
- **el-card 高度计算**: 修复当搜索区域或表格区域使用 `el-card` 组件包裹时，未减去 el-card 的 padding 高度导致页面出现滚动条的问题
- **otherHeight 参数未生效**: 修复 `otherHeight` 参数未实际从表格高度中减去的问题
- **搜索栏切换时机**: 修复显示/隐藏搜索栏时未等待 DOM 更新就触发高度计算的问题

### ⚠️ 破坏性变更

- **移除 Table 组件 `otherHeight` prop**: 该配置已移至 `tableOptions.otherHeight`
  - 旧写法: `<Table :otherHeight="40" />`
  - 新写法: `useState({ tableOptions: { otherHeight: 40 } })`

### 📝 文档

- 更新表格高度管理文档，添加 `tableOptions.otherHeight` 配置说明
- 更新 Table 组件文档，移除 `otherHeight` prop 说明
- 全面优化最佳实践文档，更新项目结构和配置示例
- 添加迁移指南说明配置方式变更
- README 添加项目 logo，优化页面布局

---

## [1.0.3] - 2025-12-23

### ✨ 新增

- **UI 配置简写**: `useState` 的 `ui` 配置现在支持简写格式
  - 简写格式: `{ searchCard: true, tableCard: false }`
  - 完整格式: `{ searchCard: { show: true }, tableCard: { show: false } }`
  - 两种格式完全兼容，可根据喜好选择

### 🐛 修复

- **表格高度计算**: 修复 `useTableHeight` 中 `queryFormRef` 无法正确获取搜索表单 DOM 元素的问题

  - 问题表现：`calculateHeight` 函数接收到的 `formHeight` 始终为 0
  - 原因：Vue 3 模板 ref 绑定与 hook 返回的共享 ref 存在兼容性问题
  - 解决方案：在 PageTemplate 中使用本地 ref 进行模板绑定，通过 watch 同步到共享状态

- **keep-alive 多页面切换**: 修复使用 keep-alive 缓存多个页面时，切换页面导致表格高度计算错误的问题
  - 问题表现：切换到其他页面再切回来，`formHeight` 变为 0
  - 原因：多个 PageTemplate 实例共享同一个高度状态，切换时状态被覆盖
  - 解决方案：重构 `useTableHeight`，每个 PageTemplate 实例创建独立的高度状态，通过 provide/inject 传递给 Table 组件

### ⚠️ 破坏性变更

- **移除 `instanceKey` prop**：PageTemplate 和 Table 组件不再需要 `instanceKey` 属性，状态隔离现在是自动的
- **移除测试辅助函数**：`resetTableHeightState` 和 `resetAllTableHeightStates` 不再导出

### 🔧 优化

- **类型重构**: 提取 `BasePageConfig` 基础接口，消除 `UseStateOptions` 和 `pageDataType` 之间的重复定义
- **PageTemplate 组件**: 使用动态组件简化搜索区域模板代码，优化 ref 绑定机制
- **useTableHeight 优化**:
  - 添加 `isCalculating` 标志防止并发计算
  - 添加 `isElementVisible` 检查，keep-alive 场景下跳过不可见元素的计算
  - 添加 `lastFormHeight` 缓存，表单高度未变化时跳过重复计算
  - 增加防抖时间（200ms），减少初始加载时的多次触发

### 📦 类型导出

- 新增 `BasePageConfig` 类型导出

---

## [1.0.2] - 2025-12-19

### ✨ 新增

- **Descriptions 组件**: 新增数据展示组件，支持字典、文件、富文本等多种展示类型
- **Table 组件**: 新增 `otherHeight` 属性，支持传入额外高度偏移用于特殊页面布局
- **instanceKey 实例隔离**: PageTemplate 和 Table 组件新增 `instanceKey` 属性，支持同一页面多个表格实例独立管理高度状态
  - 解决 Tab 切换、v-show 等场景下多表格高度计算冲突问题
  - 支持 `string` 或 `Symbol` 类型的实例标识符
  - 自动优化：隔离实例在高度未变化时跳过重复计算，避免切换闪烁

### 🔧 修改

- **表格高度计算**: `calculateHeight` 函数签名更新为 `(formHeight, otherHeight) => number`，支持动态高度偏移
- **useTableHeight**:
  - 优化为支持响应式 `otherHeight`，通过 getter 函数实现动态更新
  - 重构为支持单例模式和实例隔离模式的混合架构
  - 新增 `instanceKey` 参数，传入后创建独立的高度状态实例

### 📚 文档

- 更新 README 中表格高度配置说明
- 新增 Table 组件 `otherHeight` 属性使用文档
- 新增 `instanceKey` 实例隔离功能文档及 Tab 切换完整示例代码

---

## [1.0.1] - 2025-12-15

### ✨ 新增

- **Hook 增强**: 新增 `useDialog` 用于简化弹窗管理
- **权限控制**: 新增 `v-hasPermi` 和 `v-hasRole` 指令及编程式检查
- **工具库**: 新增 `validURL`、`isPathMatch` 等验证工具及操作辅助函数
- **测试**: 集成 Vitest 单元测试框架和 GitLab CI 配置

### 🔧 修改

- **架构升级**:
  - 支持双版本构建（Lite/Full），优化依赖管理
  - 迁移至 ESLint Flat 配置并更新核心依赖
- **构建优化**: 统一构建输出文件名为 `vue-admin-kit`
- **代码重构**: 优化项目结构和 `package.json` 配置

### 📚 文档

- 完善配置工具函数文档
- 补充核心功能使用说明（验证工具、对话框 Hook 等）

---

## [1.0.0] - 2025-11-07

### ✨ 新增

- 🎉 **初始版本发布**
- ✅ **PageTemplate 组件** - 完整的页面模板组件
  - 搜索表单 (SearchForm)
  - 表单对话框 (FormDialog)
  - 详情对话框 (DetailDialog)
  - 抽屉组件 (Drawer)
  - 30+ 子组件和表单项
- ✅ **Table 组件** - 高级表格组件
  - 基于 vxe-table 封装
  - 支持虚拟滚动
  - 支持固定列和树形数据
- ✅ **Shared 共享模块**
  - 字典管理系统
  - 权限控制工具
  - 文件上传组件
  - 富文本编辑器
  - DictTag 组件
- ✅ **TypeScript 支持**
  - 完整的类型定义
  - 类型推导和提示
- ✅ **配置文件**
  - package.json
  - tsconfig.json
  - vite.config.ts
  - .gitignore

### 📦 构建

- ✅ 支持 ES Module 格式 (114KB, gzip: 29KB)
- ✅ 支持 UMD 格式 (80KB, gzip: 24KB)
- ✅ 生成 CSS 样式文件 (19KB, gzip: 3.8KB)
- ✅ 生成 Source Map
- ✅ 正确外部化 9 个 peer dependencies
- ✅ Tree Shaking 支持

### 📚 文档

- ✅ README.md - 完整的使用文档
- ✅ 组件库规划文档.md
- ✅ 组件功能对比.md
- ✅ 快速参考.md
- ✅ 架构设计图.md
- ✅ 构建成功报告.md
- ✅ 迁移完成报告.md

### 🔧 工具

- ✅ install-deps.sh - 依赖一键安装脚本
- ✅ fix-imports.sh - 导入路径批量替换脚本

### 🎯 性能

- ✅ 打包体积优化 (gzip 后仅 29KB)
- ✅ 代码分割 (dictAdapters 独立打包)
- ✅ 91 个模块成功转换

---

## 版本说明

### 版本格式

使用语义化版本号：`主版本号.次版本号.修订号`

- **主版本号**: 不兼容的 API 更改
- **次版本号**: 向后兼容的功能新增
- **修订号**: 向后兼容的问题修复

### 版本类型标识

- ✨ 新增 (Added) - 新增功能
- 🔧 修改 (Changed) - 功能变更
- 🗑️ 弃用 (Deprecated) - 即将移除的功能
- ❌ 移除 (Removed) - 已移除的功能
- 🐛 修复 (Fixed) - Bug 修复
- 🔒 安全 (Security) - 安全相关更新

---

[Unreleased]: https://github.com/devkitio/admin-kit/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/devkitio/admin-kit/releases/tag/v1.0.0
