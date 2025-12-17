# 项目结构

```
src/
├── index.ts                    # 主入口，导出所有公开 API
├── lazy.ts                     # 懒加载入口
├── components/
│   ├── PageTemplate/           # 核心 CRUD 模板组件
│   │   ├── index.vue           # PageTemplate 主组件
│   │   ├── index.ts            # 模块导出
│   │   ├── config.ts           # 全局配置（provide/inject）
│   │   ├── components/
│   │   │   ├── dialogs/        # FormDialog、DetailDialog、Drawer、FileListDialog
│   │   │   ├── formControls/   # Input、Select、Date、Upload 等表单控件
│   │   │   ├── helpers/        # DictHelper
│   │   │   └── search/         # SearchForm
│   │   ├── hooks/
│   │   │   ├── useState.ts     # 主状态管理 hook
│   │   │   ├── useState/       # useState 实现模块
│   │   │   ├── useCrudOperations.ts
│   │   │   └── useSize.ts
│   │   ├── layout/             # 布局组件
│   │   └── utils/              # 工具函数（configOptions、downloadFile 等）
│   └── Table/                  # VXE-Table 封装
│       ├── index.vue           # Table 主组件
│       ├── hooks/              # 表格相关 hooks
│       └── utils/              # 表格工具函数
├── shared/
│   ├── index.ts                # 共享模块导出
│   ├── components/             # 共享组件（DictTag）
│   ├── directives/             # 权限指令（v-hasPermi、v-hasRole）
│   ├── hooks/                  # 共享 hooks（useDialog、useDict、usePage）
│   ├── plugins/                # Element Plus 插件配置
│   └── utils/                  # 工具函数（DictManager、验证等）
└── types/                      # TypeScript 类型定义
    ├── index.ts                # 类型导出
    ├── api.ts、base.ts、component.ts、config.ts、dict.ts 等
```

## 关键模式

- **配置对象**：使用 `defineXxxConfig()` 辅助函数实现类型安全的配置
- **Hooks 模式**：业务逻辑封装在组合式函数中（`useState`、`useDict`、`useDialog`）
- **Provide/Inject**：通过 `providePageTemplateConfig()` 注入全局配置
- **字典系统**：使用 `DictManager` 单例集中管理字典

## 入口文件

- `src/index.ts`：包的主入口，包含所有导出
- `src/lazy.ts`：懒加载版本，用于代码分割
- `examples/demo/`：开发用示例应用

## 测试组织

```
tests/
├── unit/           # 工具函数和 hooks 的单元测试
└── e2e/            # 端到端测试（占位）
```
