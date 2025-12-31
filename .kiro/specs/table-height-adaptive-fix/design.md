# Design Document

## Overview

本设计修复 `useTableHeight` Hook 中表格高度自适应功能在特定场景下失效的问题。核心问题是当搜索栏通过 `v-show` 隐藏时，元素的 `offsetHeight` 仍然有值，但元素实际不可见，导致高度计算错误。

修复方案引入元素可见性检测机制，并优化强制计算逻辑，确保在以下场景正确工作：

- 搜索栏显示/隐藏切换
- 窗口大小变化
- keep-alive 组件激活/停用

## Architecture

```mermaid
flowchart TD
    A[触发计算] --> B{isCalculating?}
    B -->|是| C[跳过计算]
    B -->|否| D{force 模式?}
    D -->|否| E{元素可见?}
    E -->|否| C
    E -->|是| F{高度变化?}
    F -->|否| C
    F -->|是| G[执行计算]
    D -->|是| H{元素可见?}
    H -->|否| I[formHeight = 0]
    H -->|是| J[formHeight = offsetHeight]
    I --> G
    J --> G
    G --> K[更新 tableHeight]
    K --> L[重置 isCalculating]
```

## Components and Interfaces

### 修改的函数

#### `isElementVisible(el: HTMLElement | null): boolean`

检测元素是否可见，用于处理 `v-show` 和 keep-alive 场景。

```typescript
function isElementVisible(el: HTMLElement | null): boolean {
  if (!el) return false;
  const rect = el.getBoundingClientRect();
  // 如果元素没有尺寸，说明不可见
  if (rect.width === 0 && rect.height === 0) return false;
  // 检查 offsetParent，如果为 null 且不是 body/html，说明不可见
  if (el.offsetParent === null && el !== document.body) return false;
  return true;
}
```

#### `calculateTableHeight(force: boolean = false): Promise<void>`

核心高度计算函数，增加 force 参数和可见性检测。

```typescript
async function calculateTableHeight(force: boolean = false): Promise<void> {
  // 防止并发计算
  if (isCalculating) return;

  const refValue = queryFormRef.value;
  const elementVisible = isElementVisible(refValue);

  // 非强制计算时，如果元素不可见则跳过
  if (!force && refValue && !elementVisible) {
    return;
  }

  // 如果元素不可见（如 v-show 隐藏），formHeight 视为 0
  const formHeight = elementVisible ? refValue?.offsetHeight ?? 0 : 0;

  // 如果表单高度没变且非强制计算，跳过计算
  if (!force && lastFormHeight === formHeight && isHeightReady.value) {
    return;
  }

  isCalculating = true;
  // ... 执行计算逻辑
  isCalculating = false;
}
```

### 调用方修改

#### `toggleSearch()` in RightTableToolbar.vue

搜索栏切换时需要等待 DOM 更新后再触发高度计算：

```typescript
async function toggleSearch() {
  pageData.showSearch = !pageData.showSearch;
  await nextTick();
  emits("setTableHeight");
}
```

## Data Models

### 内部状态

| 状态             | 类型           | 说明                             |
| ---------------- | -------------- | -------------------------------- |
| `isCalculating`  | `boolean`      | 防并发标志，计算进行中为 true    |
| `lastFormHeight` | `number`       | 上次计算的表单高度，用于缓存优化 |
| `isHeightReady`  | `Ref<boolean>` | 高度是否已完成首次计算           |

### 函数参数

| 参数    | 类型      | 默认值  | 说明                           |
| ------- | --------- | ------- | ------------------------------ |
| `force` | `boolean` | `false` | 强制计算，忽略缓存和可见性检查 |

## Correctness Properties

_A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees._

### Property 1: 元素可见性检测正确性

_For any_ HTML 元素，当其 `getBoundingClientRect()` 返回的 width 和 height 都为 0 时，`isElementVisible` 函数应返回 `false`；当元素有实际尺寸时，应返回 `true`。

**Validates: Requirements 1.3, 3.3**

### Property 2: 搜索栏可见性变化时的高度计算

_For any_ 搜索栏可见性状态变化（显示 → 隐藏 或 隐藏 → 显示），当触发高度计算时：

- 若搜索栏不可见，formHeight 应为 0
- 若搜索栏可见，formHeight 应为实际的 offsetHeight 值

**Validates: Requirements 1.1, 1.2**

### Property 3: 强制计算模式行为

_For any_ 高度计算调用，当 `force=true` 时：

- 即使 `lastFormHeight` 与当前 formHeight 相同，也应执行计算
- 即使元素不可见，也应执行计算（formHeight 视为 0）

**Validates: Requirements 2.1, 2.2**

### Property 4: 非强制计算的跳过逻辑

_For any_ 高度计算调用，当 `force=false` 且元素不可见时，应跳过计算不执行。

**Validates: Requirements 2.3, 3.1**

### Property 5: 并发控制正确性

_For any_ 高度计算调用序列，当 `isCalculating=true` 时，新的计算请求应被忽略；计算完成后 `isCalculating` 应重置为 `false`。

**Validates: Requirements 4.1, 4.2, 4.3**

### Property 6: keep-alive 激活后的计算

_For any_ 从 keep-alive 缓存激活的组件，当元素重新可见后，强制计算应能正确执行并更新表格高度。

**Validates: Requirements 3.2**

## Error Handling

| 场景                         | 处理方式               |
| ---------------------------- | ---------------------- |
| `queryFormRef` 为 null       | formHeight 默认为 0    |
| `calculateHeight` 配置未提供 | 跳过计算，保持当前高度 |
| 计算结果小于 200             | 使用最小值 200         |
| 并发计算请求                 | 忽略后续请求           |

## Testing Strategy

### 单元测试

使用 Vitest 测试框架，测试以下场景：

1. **isElementVisible 函数测试**

   - 元素为 null 时返回 false
   - 元素尺寸为 0 时返回 false
   - 元素有尺寸时返回 true
   - offsetParent 为 null 时返回 false

2. **calculateTableHeight 函数测试**
   - 非强制模式下元素不可见时跳过计算
   - 强制模式下元素不可见时 formHeight 为 0
   - 并发调用时只执行第一个
   - 高度未变化时跳过计算

### 属性测试

使用 fast-check 进行属性测试，每个属性测试至少运行 100 次迭代。

测试标签格式：`Feature: table-height-adaptive-fix, Property N: {property_text}`

### 测试文件组织

```
tests/unit/
├── useTableHeight.test.ts  # 现有测试文件，需要扩展
```
