# 贡献指南

感谢你考虑为 @devkitio/admin-kit 做出贡献！

## 📋 目录

- [行为准则](#行为准则)
- [如何贡献](#如何贡献)
- [开发流程](#开发流程)
- [代码规范](#代码规范)
- [提交规范](#提交规范)
- [Pull Request 流程](#pull-request-流程)

---

## 行为准则

我们期望所有贡献者遵守以下准则：

- 🤝 尊重所有贡献者
- 💬 使用友善和包容的语言
- 🎯 关注代码质量和最佳实践
- 📝 提供清晰的文档和注释
- 🐛 报告问题时提供详细信息

---

## 如何贡献

### 报告 Bug

如果你发现了 bug，请：

1. 检查 [Issues](https://github.com/devkitio/admin-kit/issues) 确保问题未被报告
2. 创建新 Issue，包含以下信息：
   - 📝 清晰的标题和描述
   - 🔄 复现步骤
   - 🎯 期望行为
   - 📸 截图（如适用）
   - 💻 环境信息（浏览器、Node 版本等）

### 提出新功能

如果你有新功能建议：

1. 先在 Issues 中讨论
2. 说明功能的用途和价值
3. 提供使用场景示例
4. 等待社区反馈

### 修复 Bug 或实现功能

1. Fork 仓库
2. 创建特性分支
3. 编写代码和测试
4. 提交 Pull Request

---

## 开发流程

### 1. 克隆仓库

```bash
git clone https://github.com/devkitio/admin-kit.git
cd page-template
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 启动开发服务器

```bash
pnpm dev
```

### 4. 构建

```bash
# 构建库文件
pnpm build

# 构建类型定义
pnpm build:types

# 完整构建
pnpm build:full
```

### 5. 预览

```bash
pnpm preview
```

---

## 代码规范

### TypeScript

- ✅ 使用 TypeScript 编写所有代码
- ✅ 提供完整的类型定义
- ✅ 避免使用 `any` 类型
- ✅ 使用接口定义复杂类型

```typescript
// ✅ 推荐
interface UserInfo {
  id: number
  name: string
  email?: string
}

// ❌ 不推荐
const user: any = { id: 1, name: 'John' }
```

### Vue 组件

- ✅ 使用 Composition API
- ✅ 使用 `<script setup>` 语法
- ✅ Props 必须有类型定义
- ✅ 导出的组件要有注释

```vue
<script setup lang="ts">
/**
 * 页面模板组件
 * @description 提供完整的 CRUD 页面解决方案
 */
interface Props {
  columns: Array<any>
  api?: object
}

const props = withDefaults(defineProps<Props>(), {
  api: () => ({})
})
</script>
```

### 命名规范

- **组件名**: PascalCase (`PageTemplate`, `FormDialog`)
- **文件名**: PascalCase.vue (`SearchForm.vue`)
- **变量/函数**: camelCase (`userName`, `handleClick`)
- **常量**: UPPER_SNAKE_CASE (`MAX_SIZE`, `DEFAULT_CONFIG`)
- **类型/接口**: PascalCase (`UserInfo`, `ApiConfig`)

### 注释规范

```typescript
/**
 * 加载字典数据
 * @param dictType 字典类型
 * @returns 字典数据数组
 */
async function loadDict(dictType: string): Promise<DictData[]> {
  // 实现代码
}
```

---

## 提交规范

使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Type 类型

- `feat`: 新增功能
- `fix`: 修复 Bug
- `docs`: 文档变更
- `style`: 代码格式（不影响功能）
- `refactor`: 重构（既不是新增功能，也不是修复 Bug）
- `perf`: 性能优化
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动
- `revert`: 回滚提交

### 示例

```bash
# 新增功能
git commit -m "feat(PageTemplate): 添加批量删除功能"

# 修复 Bug
git commit -m "fix(Table): 修复分页器显示错误"

# 文档更新
git commit -m "docs(README): 更新安装说明"

# 代码重构
git commit -m "refactor(shared): 优化字典管理逻辑"
```

---

## Pull Request 流程

### 1. 创建分支

```bash
# 功能分支
git checkout -b feature/add-export-excel

# Bug 修复分支
git checkout -b fix/table-pagination

# 文档分支
git checkout -b docs/update-api
```

### 2. 编写代码

- 遵循代码规范
- 添加必要的注释
- 编写或更新测试
- 更新相关文档

### 3. 提交更改

```bash
git add .
git commit -m "feat(Table): 添加导出 Excel 功能"
```

### 4. 推送到 GitHub

```bash
git push origin feature/add-export-excel
```

### 5. 创建 Pull Request

在 GitHub 上创建 Pull Request，包含：

- 📝 **清晰的标题**: 简要说明更改内容
- 📋 **详细描述**: 
  - 更改的动机和背景
  - 实现方式
  - 测试情况
  - 截图（如适用）
- 🔗 **关联 Issue**: 使用 `Closes #123` 关联相关 Issue
- ✅ **检查清单**:
  - [ ] 代码遵循项目规范
  - [ ] 已添加/更新测试
  - [ ] 已更新文档
  - [ ] 所有测试通过
  - [ ] 构建成功

### 6. 代码审查

- 响应审查意见
- 进行必要的修改
- 保持讨论的友好和建设性

### 7. 合并

PR 被批准后，维护者将合并你的代码。

---

## 📂 项目结构

```
PageTemplate/
├── src/                    # 源代码
│   ├── PageTemplate/      # 页面模板组件
│   ├── Table/             # 表格组件
│   ├── shared/            # 共享模块
│   └── index.ts           # 入口文件
├── docs/                  # 文档
├── examples/              # 示例
├── tests/                 # 测试
│   ├── unit/             # 单元测试
│   └── e2e/              # E2E 测试
├── scripts/              # 脚本
├── dist/                 # 构建产物
└── ...配置文件
```

---

## 🧪 测试

### 运行测试

```bash
# 运行所有测试
pnpm test

# 运行单元测试
pnpm test:unit

# 运行 E2E 测试
pnpm test:e2e

# 测试覆盖率
pnpm test:coverage
```

### 编写测试

```typescript
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PageTemplate from '../PageTemplate/index.vue'

describe('PageTemplate', () => {
  it('renders correctly', () => {
    const wrapper = mount(PageTemplate, {
      props: {
        columns: []
      }
    })
    expect(wrapper.exists()).toBe(true)
  })
})
```

---

## 📝 文档

### 更新文档

- README.md: 主要使用文档
- API 文档: 组件 Props、Events、Slots
- 示例代码: 放在 `examples/` 目录

### 文档格式

使用 Markdown，包含：

- 清晰的标题层级
- 代码示例
- 参数说明表格
- 注意事项和提示

---

## 💡 开发建议

### 最佳实践

1. **保持组件简单** - 单一职责原则
2. **使用 TypeScript** - 充分利用类型系统
3. **编写测试** - 提高代码可靠性
4. **性能优化** - 注意组件性能
5. **可访问性** - 支持键盘导航和屏幕阅读器

### 常见问题

#### Q: 如何调试组件？

使用 Vue DevTools 和浏览器开发者工具。

#### Q: 如何测试组件？

使用 Vitest 和 @vue/test-utils。

#### Q: 如何发布新版本？

只有维护者可以发布。遵循语义化版本规范。

---

## 🙋 获取帮助

如果你遇到问题：

1. 📖 查看 [文档](./README.md)
2. 🔍 搜索 [Issues](https://github.com/devkitio/admin-kit/issues)
3. 💬 创建新 Issue
4. 📧 联系维护者

---

## 📜 许可证

通过贡献代码，你同意你的贡献将在 MIT 许可证下发布。

---

**感谢你的贡献！** 🎉
