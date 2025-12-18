# 设计文档

## 概述

为 `ColumnConfigItem` 类型扩展 `tags` 配置属性，在 `useDictColumns` hook 中处理标签渲染逻辑，通过 VXE-Table 的 `slots.default` 机制在单元格中渲染文本内容和 Element Plus Tag 组件。

## 架构

```
┌─────────────────────────────────────────────────────────────┐
│                      列配置 (columnsConfig)                   │
│  { field: 'name', title: '名称', tags: { field: 'tagList' } } │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   useDictColumns Hook                        │
│  - 检测 tags 配置                                            │
│  - 注入 slots.default 渲染函数                               │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   VXE-Table 渲染                             │
│  slots.default({ row }) => [文本内容, Tag组件...]            │
└─────────────────────────────────────────────────────────────┘
```

## 组件与接口

### TagConfig 类型定义

```typescript
// src/types/component.ts
import type { TagProps } from "element-plus";

/**
 * Element Plus Tag 类型
 */
type TagType = "primary" | "success" | "warning" | "danger" | "info";

/**
 * 标签项类型（对象格式，支持 Element Plus Tag 所有属性）
 */
interface TagItem extends Partial<TagProps> {
  /** 标签文本（必填） */
  label: string;
}

/**
 * 标签数据类型
 */
type TagData = string | string[] | TagItem[];

/**
 * 标签渲染配置（继承 Element Plus Tag 所有属性作为默认值）
 *
 * Element Plus Tag 支持的属性（参考 https://element-plus.org/zh-CN/component/tag）：
 * - type: 'primary' | 'success' | 'warning' | 'danger' | 'info' - 类型
 * - size: 'large' | 'default' | 'small' - 尺寸
 * - effect: 'dark' | 'light' | 'plain' - 主题
 * - closable: boolean - 是否可关闭
 * - disableTransitions: boolean - 是否禁用渐变动画
 * - hit: boolean - 是否有边框描边
 * - color: string - 背景色
 * - round: boolean - 是否圆形标签
 */
interface TagConfig extends Partial<TagProps> {
  /** 标签数据来源字段，默认使用当前列的 field */
  field?: string;
  /** 标签文本字段名，默认 'label'（用于对象数组格式） */
  labelKey?: string;
  /** 标签类型字段名，默认 'type'（用于对象数组格式） */
  typeKey?: string;
  /** 按标签文本映射类型 */
  typeMap?: Record<string, TagType>;
  /** 按标签文本映射完整 Tag 属性 */
  propsMap?: Record<string, Partial<TagProps>>;
  /** 最大显示数量 */
  max?: number;
}

/**
 * 扩展 ColumnConfigItem
 */
interface ColumnConfigItem extends VxeColumn {
  // ... 现有属性
  /** 标签渲染配置 */
  tags?: TagConfig;
}
```

### 渲染函数

```typescript
// src/components/Table/hooks/useDictColumns.ts

/**
 * 创建标签渲染函数
 */
function createTagsRenderer(column: ColumnConfigItem): CellRenderer {
  const tagsConfig = column.tags!;
  const dataField = tagsConfig.field || column.field;

  return ({ row }) => {
    const cellValue = row[column.field!];
    const tagsData = row[dataField!];

    // 解析标签数据
    const tags = normalizeTagsData(tagsData);

    // 应用 max 限制
    const visibleTags = tagsConfig.max ? tags.slice(0, tagsConfig.max) : tags;
    const hiddenCount = tags.length - visibleTags.length;

    // 渲染
    return h(
      "div",
      { class: "cell-with-tags" },
      [
        h("span", cellValue),
        ...visibleTags.map((tag) =>
          h(
            ElTag,
            {
              // 合并属性：默认值 < TagConfig < propsMap < typeMap < TagItem
              ...resolveTagProps(tag, tagsConfig),
              class: "ml-1",
            },
            () => (typeof tag === "string" ? tag : tag.label)
          )
        ),
        hiddenCount > 0 &&
          h(
            ElTag,
            {
              type: "info",
              size: tagsConfig.size || "small",
            },
            () => `+${hiddenCount}`
          ),
      ].filter(Boolean)
    );
  };
}

/**
 * 解析标签属性（支持 Element Plus Tag 所有属性）
 */
function resolveTagProps(
  tag: string | TagItem,
  config: TagConfig
): Partial<TagProps> {
  const label = typeof tag === "string" ? tag : tag.label;
  const tagItemProps = typeof tag === "object" ? tag : {};

  // 默认属性
  const defaults: Partial<TagProps> = {
    type: "info",
    size: "small",
    effect: "light",
  };

  // 从 config 提取 Tag 属性（排除自定义字段）
  const { field, typeMap, propsMap, max, ...configTagProps } = config;

  // propsMap 映射
  const mappedProps = propsMap?.[label] || {};

  // typeMap 映射
  const mappedType = typeMap?.[label] ? { type: typeMap[label] } : {};

  return {
    ...defaults,
    ...configTagProps,
    ...mappedProps,
    ...mappedType,
    ...tagItemProps,
  };
}
```

## 数据模型

### 输入数据格式

| 格式       | 示例                                  | 说明       |
| ---------- | ------------------------------------- | ---------- |
| 字符串数组 | `['利宝黑', '黑']`                    | 最常用格式 |
| 对象数组   | `[{label: '利宝黑', type: 'danger'}]` | 自带类型   |
| 单字符串   | `'利宝黑'`                            | 单个标签   |

### 属性解析优先级

1. 对象自带的属性（TagItem 中的 type、color 等）
2. `propsMap` 映射（按标签文本匹配完整属性）
3. `typeMap` 映射（按标签文本匹配类型）
4. TagConfig 中的默认属性（type、size、effect 等）
5. 内置默认值：`{ type: 'info', size: 'small', effect: 'light' }`

## 正确性属性

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: 标签配置触发渲染

_For any_ 列配置包含 `tags` 属性，渲染输出 SHALL 包含 Tag 组件元素

**Validates: Requirements 1.1**

### Property 2: 字段读取正确性

_For any_ `tags.field` 配置值，系统 SHALL 从该字段读取标签数据；未配置时 SHALL 从列的 `field` 读取

**Validates: Requirements 1.2, 1.3**

### Property 3: 类型映射正确性

_For any_ `typeMap` 配置和标签文本，渲染的 Tag 类型 SHALL 与映射表匹配

**Validates: Requirements 2.2**

### Property 4: 数据格式兼容性

_For any_ 字符串数组、对象数组或单字符串输入，系统 SHALL 正确解析并渲染对应数量的标签

**Validates: Requirements 3.1, 3.2, 3.3**

### Property 5: 错误容忍性

_For any_ 非法输入（null、undefined、数字、非预期对象），系统 SHALL 不抛出错误且不渲染标签

**Validates: Requirements 3.4**

### Property 6: 数量限制正确性

_For any_ `tags.max` 配置值 N 和标签数组长度 M，显示的标签数量 SHALL 等于 min(N, M)，且当 M > N 时显示 "+{M-N}"

**Validates: Requirements 4.1, 4.2**

## 错误处理

| 场景                          | 处理方式                   |
| ----------------------------- | -------------------------- |
| `tags.field` 指向不存在的字段 | 返回空数组，不渲染标签     |
| 标签数据为 null/undefined     | 不渲染标签                 |
| 标签数据格式非法              | 静默忽略，不抛错           |
| `typeMap` 未匹配              | 使用 defaultType 或 'info' |

## 测试策略

### 单元测试

- `normalizeTagsData` 函数：各种输入格式的解析
- `resolveTagType` 函数：类型解析优先级
- `createTagsRenderer` 函数：渲染输出验证

### 属性测试

使用 fast-check 进行属性测试：

```typescript
import fc from "fast-check";

// Property 4: 数据格式兼容性
fc.assert(
  fc.property(
    fc.oneof(
      fc.array(fc.string()), // 字符串数组
      fc.array(fc.record({ label: fc.string() })), // 对象数组
      fc.string() // 单字符串
    ),
    (input) => {
      const result = normalizeTagsData(input);
      return Array.isArray(result);
    }
  )
);
```
