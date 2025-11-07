# 发布前检查清单

在发布新版本前，请确保完成以下检查项：

## 📋 代码质量

- [ ] 所有 TypeScript 类型错误已修复
- [ ] 代码已通过 ESLint 检查
- [ ] 代码已格式化（Prettier）
- [ ] 无 console.log 和 debugger
- [ ] 所有组件都有必要的注释

## 🧪 测试

- [ ] 所有单元测试通过
- [ ] 所有 E2E 测试通过
- [ ] 测试覆盖率 > 80%
- [ ] 手动测试核心功能
- [ ] 浏览器兼容性测试

## 📦 构建

- [ ] `npm run build` 成功
- [ ] `npm run build:types` 成功
- [ ] dist 目录包含所有必要文件：
  - [ ] page-template.es.js
  - [ ] page-template.umd.js
  - [ ] style.css
  - [ ] *.map 文件
- [ ] 检查打包体积是否合理
- [ ] 验证外部依赖正确配置

## 📚 文档

- [ ] README.md 已更新
- [ ] CHANGELOG.md 已更新
- [ ] API 文档已更新
- [ ] 示例代码已更新
- [ ] 版本号已更新

## 🔍 package.json 检查

- [ ] `name` 正确
- [ ] `version` 已更新（遵循语义化版本）
- [ ] `description` 准确
- [ ] `keywords` 完整
- [ ] `main` 路径正确
- [ ] `module` 路径正确
- [ ] `types` 路径正确
- [ ] `exports` 配置正确
- [ ] `files` 包含所有需要发布的文件
- [ ] `peerDependencies` 完整
- [ ] `repository` 信息正确
- [ ] `bugs` URL 正确
- [ ] `homepage` URL 正确

## 🔒 安全

- [ ] 无已知安全漏洞
- [ ] 依赖包已更新到安全版本
- [ ] `npm audit` 无高危问题

## 📄 许可证

- [ ] LICENSE 文件存在
- [ ] 许可证信息正确
- [ ] 版权年份正确

## 🚀 发布准备

- [ ] Git 仓库无未提交的更改
- [ ] 所有更改已推送到远程仓库
- [ ] 创建 Git tag（如 v1.0.0）
- [ ] GitHub Release 准备就绪

## 📮 NPM 发布

- [ ] 登录 NPM 账号
- [ ] 包名未被占用
- [ ] 发布范围正确（@ruoyi）
- [ ] .npmignore 配置正确
- [ ] 执行 `npm publish --dry-run` 预检查

## ✅ 发布命令

```bash
# 1. 更新版本号
npm version [major|minor|patch]

# 2. 构建
npm run build:full

# 3. 预发布检查
npm publish --dry-run

# 4. 发布到 NPM
npm publish

# 5. 推送 tag
git push origin --tags
```

## 🎯 发布后验证

- [ ] NPM 包可正常安装
- [ ] 包含正确的文件
- [ ] README 在 NPM 上正确显示
- [ ] 在实际项目中测试
- [ ] 更新文档网站（如有）
- [ ] 发布 Release Notes

## 📢 宣传

- [ ] 更新项目主页
- [ ] 社交媒体公告
- [ ] 通知用户和贡献者
- [ ] 更新相关文档链接

---

## 🔄 语义化版本规范

- **主版本号 (Major)**: 不兼容的 API 更改
  ```bash
  npm version major  # 1.0.0 -> 2.0.0
  ```

- **次版本号 (Minor)**: 向后兼容的功能新增
  ```bash
  npm version minor  # 1.0.0 -> 1.1.0
  ```

- **修订号 (Patch)**: 向后兼容的问题修复
  ```bash
  npm version patch  # 1.0.0 -> 1.0.1
  ```

---

## 📝 CHANGELOG 模板

```markdown
## [版本号] - YYYY-MM-DD

### ✨ 新增
- 新功能描述

### 🔧 修改
- 功能变更描述

### 🐛 修复
- Bug 修复描述

### ❌ 移除
- 移除功能描述

### 🔒 安全
- 安全相关更新
```

---

**检查完成后，即可发布！** 🚀
