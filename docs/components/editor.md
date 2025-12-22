# Editor

富文本编辑器组件，基于 WangEditor 封装。

## 依赖安装

Editor 组件需要安装可选依赖：

```bash
pnpm add @wangeditor/editor @wangeditor/editor-for-vue dompurify
```

## 表单配置

```typescript
const formConfig = [
  {
    type: "editor",
    prop: "content",
    label: "内容",
    span: 24,
  },
];
```

## 注意事项

- Editor 组件通常需要占满整行，建议设置 `span: 24`
- 内容渲染时会使用 DOMPurify 进行安全过滤
