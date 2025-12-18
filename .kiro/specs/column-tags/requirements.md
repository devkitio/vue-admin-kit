# 需求文档

## 简介

为表格列配置增加标签（Tag）渲染功能，支持在单元格内容后追加显示来自接口返回数据的标签数组。

## 术语表

- **ColumnConfigItem**：表格列配置项类型，扩展自 VXE-Table 的 VxeColumn
- **Tag**：Element Plus 的标签组件，用于标记和分类
- **TagConfig**：标签渲染配置对象
- **slots.default**：VXE-Table 列的默认插槽，用于自定义单元格渲染

## 技术方案

### VXE-Table 渲染机制

VXE-Table 支持通过 `slots.default` 自定义单元格渲染：

```typescript
// 列配置
{
  field: 'customerName',
  title: '客户名称',
  slots: {
    default: ({ row }) => h('div', [
      h('span', row.customerName),
      h(ElTag, { type: 'danger' }, () => '利宝黑')
    ])
  }
}
```

### 实现位置

在 `useDictColumns.ts` hook 中扩展，类似现有的字典列处理逻辑：

1. 检测列配置中的 `tags` 属性
2. 自动注入 `slots.default` 渲染函数
3. 渲染原始内容 + Tag 组件

## 需求

### 需求 1

**用户故事：** 作为开发者，我希望在列配置中声明标签渲染规则，以便在表格单元格中自动显示标签。

#### 验收标准

1. WHEN 列配置包含 `tags` 属性 THEN 系统 SHALL 在单元格内容后渲染标签组件
2. WHEN `tags.field` 指定字段名 THEN 系统 SHALL 从该字段读取标签数据
3. WHEN `tags.field` 未指定 THEN 系统 SHALL 从当前列的 `field` 字段读取标签数据
4. WHEN 标签数据为空数组或 undefined THEN 系统 SHALL 不渲染任何标签

### 需求 2

**用户故事：** 作为开发者，我希望能够自定义标签的样式类型，以便区分不同含义的标签。

#### 验收标准

1. WHEN `tags.type` 为字符串 THEN 系统 SHALL 对所有标签应用该类型样式
2. WHEN `tags.typeMap` 为对象 THEN 系统 SHALL 根据标签文本匹配对应的类型样式
3. WHEN 标签文本在 `typeMap` 中未找到 THEN 系统 SHALL 使用 `tags.defaultType` 或 'info' 作为默认类型
4. WHEN 类型值为 'primary' | 'success' | 'warning' | 'danger' | 'info' THEN 系统 SHALL 渲染对应颜色的 Element Plus Tag

### 需求 3

**用户故事：** 作为开发者，我希望标签数据支持多种格式，以便适配不同的接口返回结构。

#### 验收标准

1. WHEN 标签数据为字符串数组 `['标签1', '标签2']` THEN 系统 SHALL 直接渲染每个字符串为标签
2. WHEN 标签数据为对象数组 `[{label: '标签1', type: 'danger'}]` THEN 系统 SHALL 使用对象的 label 和 type 属性
3. WHEN 标签数据为单个字符串 THEN 系统 SHALL 将其作为单个标签渲染
4. WHEN 标签数据格式不符合预期 THEN 系统 SHALL 静默忽略，不抛出错误

### 需求 4

**用户故事：** 作为开发者，我希望能够控制标签的显示数量和样式细节，以便优化表格显示效果。

#### 验收标准

1. WHEN `tags.max` 指定最大数量 THEN 系统 SHALL 只显示前 N 个标签
2. WHEN 标签数量超过 `tags.max` THEN 系统 SHALL 显示 "+N" 的省略提示
3. WHEN `tags.size` 指定尺寸 THEN 系统 SHALL 应用对应的标签尺寸
4. WHEN `tags.effect` 指定效果 THEN 系统 SHALL 应用 'dark' | 'light' | 'plain' 效果
