# 技术栈

## 核心技术

- **Vue 3.4+**：使用 Composition API 和 `<script setup>` 语法
- **TypeScript 5.7**：启用严格模式
- **Element Plus 2.x**：UI 组件库
- **VXE-Table 4.x**：高级表格组件
- **VXE-PC-UI 4.x**：额外 UI 组件

## 构建系统

- **Vite 6**：开发和生产构建
- **pnpm 9.15**：包管理器
- **UnoCSS**：原子化 CSS 工具
- **Terser**：生产环境代码压缩

## 测试与质量

- **Vitest**：单元测试框架，使用 jsdom 环境
- **ESLint 9**：扁平配置（TypeScript + Vue + Prettier）
- **vue-tsc**：类型检查

## 主要依赖

- **@vueuse/core**：Vue 组合式工具函数
- **dayjs**：日期处理
- **WangEditor**（可选）：富文本编辑器
- **DOMPurify**（可选）：HTML 安全过滤

## 常用命令

```bash
# 开发
pnpm dev              # 启动开发服务器（端口 3000）

# 构建
pnpm build            # 完整构建（代码 + 类型）
pnpm build:code       # 构建精简版和完整版
pnpm build:code:lite  # 仅构建精简版（ES 格式）
pnpm build:code:full  # 构建完整版（ES + UMD）
pnpm build:types      # 生成 TypeScript 类型声明

# 测试
pnpm test             # 运行测试
pnpm test:watch       # 监听模式运行测试
pnpm test:coverage    # 运行测试并生成覆盖率报告

# 代码质量
pnpm lint             # ESLint 检查并自动修复
pnpm format           # Prettier 格式化

# 维护
pnpm clean            # 删除 dist 和 node_modules
pnpm reinstall        # 清理后重新安装
```

## 构建产物

两个发布版本：

- **精简版**（`vue-admin-kit.es.js`）：外部依赖不打包，体积更小
- **完整版**（`vue-admin-kit.full.es.js`、`.umd.js`）：所有依赖打包在内
