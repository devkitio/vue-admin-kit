# Design Document

## Overview

本设计修复 PageTemplate 组件中 el-card 组件高度计算问题。当搜索区域或表格区域使用 `el-card` 组件包裹时，需要正确计算 el-card 带来的额外高度（padding、border），确保表格高度自适应正确，避免页面出现不必要的滚动条。

核心修复思路：

1. **搜索区域**：当前 `queryFormRef` 已经绑定到包含 el-card 的外层 div，`offsetHeight` 已包含 el-card 高度，无需额外处理
2. **表格区域**：当 `tableCard: true` 时，表格被 el-card 包裹，需要从计算的表格高度中减去 el-card 的 padding 高度

## Architecture

```mermaid
flowchart TD
    A[触发高度计算] --> B{获取 formHeight}
    B --> C[queryFormRef.offsetHeight]
    C --> D{tableCard 配置?}
    D -->|true| E[减去 el-card padding]
    D -->|false| F[不减去额外高度]
    E --> G[调用 calculateHeight]
    F --> G
    G --> H[设置 tableHeight]
```

## Components and Interfaces

### 修改的组件

#### 1. useTableHeight Hook

增加 `tableCardPadding` 配置选项，用于指定表格区域 el-card 的 padding 高度。

```typescript
export interface UseTableHeightOptions {
  /**
   * 其他高度偏移量（用于补偿额外的 UI 元素高度）
   */
  otherHeight?: number | (() => number);

  /**
   * 表格区域 el-card 的 padding 高度
   * 当 tableCard: true 时，需要从表格高度中减去此值
   * 默认值：0（不减去）
   * Element Plus el-card 默认 padding 为 20px（上下各 20px，共 40px）
   */
  tableCardPadding?: number | (() => number);
}
```

#### 2. PageTemplate 组件

在创建 `useTableHeight` 时，根据 `tableCard` 配置传入 `tableCardPadding`。

```typescript
// 计算 tableCard padding
const tableCardPadding = computed(() => {
  return showTableCard.value ? 40 : 0; // el-card 默认 padding: 20px * 2
});

// 创建表格高度状态
const tableHeightState = useTableHeight({
  tableCardPadding: () => tableCardPadding.value,
});
```

### 修改的函数

#### `calculateTableHeight` 函数

在计算最终表格高度时，减去 `tableCardPadding`。

```typescript
async function calculateTableHeight(force: boolean = false): Promise<void> {
  // ... 现有逻辑 ...

  const { dependencies } = usePageTemplateConfig();
  const userCalculateHeight = dependencies.calculateHeight;

  if (userCalculateHeight) {
    const height = userCalculateHeight(formHeight, getOtherHeight());
    // 减去 tableCard 的 padding 高度
    const finalHeight = height - getTableCardPadding();
    tableHeight.value = Math.max(finalHeight, 200);
    isHeightReady.value = true;
    lastFormHeight = formHeight;
  }

  // ... 现有逻辑 ...
}
```

## Data Models

### 配置选项

| 选项               | 类型                       | 默认值 | 说明                             |
| ------------------ | -------------------------- | ------ | -------------------------------- |
| `otherHeight`      | `number \| (() => number)` | `0`    | 其他高度偏移量                   |
| `tableCardPadding` | `number \| (() => number)` | `0`    | 表格区域 el-card 的 padding 高度 |

### Element Plus el-card 默认样式

| 属性            | 值                                      | 说明                    |
| --------------- | --------------------------------------- | ----------------------- |
| `padding`       | `20px`                                  | 内边距，上下左右各 20px |
| `border`        | `1px solid var(--el-card-border-color)` | 边框                    |
| `border-radius` | `4px`                                   | 圆角                    |

当 `tableCard: true` 时，表格被 el-card 包裹，需要减去的高度为：

- 上下 padding：20px × 2 = 40px
- 边框可忽略（2px）

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: 搜索区域高度计算正确性

_For any_ 搜索区域配置（无论 searchCard 为 true 或 false），`formHeight` 应等于 `queryFormRef.offsetHeight`，即 DOM 元素的实际高度（已包含 el-card 的 padding 和 border）。

**Validates: Requirements 1.1, 1.2, 1.3**

### Property 2: 表格区域高度计算正确性

_For any_ 表格区域配置：

- 当 `tableCardPadding > 0` 时，最终表格高度应为 `calculateHeight(formHeight, otherHeight) - tableCardPadding`
- 当 `tableCardPadding = 0` 时，最终表格高度应为 `calculateHeight(formHeight, otherHeight)`

**Validates: Requirements 2.1, 2.2, 2.3**

### Property 3: 向后兼容性

_For any_ 不传入 `tableCardPadding` 选项的调用，`useTableHeight` 的行为应与修改前完全一致，返回的接口结构不变，`otherHeight` 选项功能正常。

**Validates: Requirements 4.1, 4.2, 4.3**

## Error Handling

| 场景                            | 处理方式               |
| ------------------------------- | ---------------------- |
| `tableCardPadding` 为负数       | 视为 0 处理            |
| `tableCardPadding` 函数抛出异常 | 捕获异常，使用默认值 0 |
| 计算结果小于 200                | 使用最小值 200         |

## Testing Strategy

### 单元测试

使用 Vitest 测试框架，测试以下场景：

1. **tableCardPadding 配置测试**

   - 传入数值时正确减去 padding
   - 传入函数时正确调用并减去 padding
   - 不传入时默认为 0
   - 负数时视为 0

2. **高度计算测试**

   - 验证 formHeight 等于 DOM 元素 offsetHeight
   - 验证最终高度正确减去 tableCardPadding
   - 验证最小高度限制（200px）

3. **向后兼容性测试**
   - 不传入新选项时行为不变
   - otherHeight 选项仍然正常工作
   - 返回的接口结构不变

### 属性测试

使用 fast-check 进行属性测试，每个属性测试至少运行 100 次迭代。

测试标签格式：`Feature: el-card-height-calculation, Property N: {property_text}`

### 测试文件组织

```
tests/unit/
├── useTableHeight.test.ts  # 现有测试文件，需要扩展
```

## otherHeight 参数传递设计

### 问题分析

当前 `otherHeight` 参数存在以下问题：

1. **Table 组件**接收了 `otherHeight` prop，但没有使用它
2. **PageTemplate 组件**调用 `useTableHeight` 时没有传递 `otherHeight` 选项
3. **useTableHeight hook** 支持 `otherHeight` 选项，但没有被正确传递

### 解决方案

#### 1. 从 pageData.tableOptions 获取 otherHeight

在 `PageTemplate` 组件中，从 `pageData.tableOptions.otherHeight` 获取配置，并传递给 `useTableHeight`。

```typescript
// PageTemplate/index.vue
const otherHeight = computed(() => {
  return pageData.tableOptions?.otherHeight ?? 0;
});

const tableHeightState = useTableHeight({
  otherHeight: () => {
    const value = otherHeight.value;
    return typeof value === "function" ? value() : value;
  },
  tableCardPadding: () => tableCardPadding.value,
});
```

#### 2. 移除 Table 组件中未使用的 otherHeight prop

```typescript
// Table/index.vue
// 移除以下代码：
// const props = withDefaults(
//   defineProps<{
//     otherHeight?: number;
//   }>(),
//   {
//     otherHeight: 0,
//   }
// );
```

#### 3. 扩展 tableOptions 类型定义

```typescript
// types/component.ts
export interface TableOptions {
  // ... 现有属性 ...

  /**
   * 其他高度偏移量（用于补偿额外的 UI 元素高度）
   * 会传递给 calculateHeight 函数的第二个参数
   */
  otherHeight?: number | (() => number);
}
```

### Property 4: otherHeight 参数传递正确性

_For any_ `pageData.tableOptions.otherHeight` 配置：

- 当配置为数值时，该值应被传递给 `calculateHeight` 函数的第二个参数
- 当配置为函数时，函数返回值应被传递给 `calculateHeight` 函数的第二个参数
- 当未配置时，应使用默认值 0

**Validates: Requirements 5.1, 5.2, 5.3, 5.5**
