# Implementation Plan: 表格高度自适应修复

## Overview

修复 `useTableHeight` Hook 中的高度计算逻辑，增加元素可见性检测和强制计算模式，确保在搜索栏切换、窗口变化、keep-alive 等场景下正确工作。

## Tasks

- [x] 1. 修改 useTableHeight Hook 核心逻辑

  - [x] 1.1 更新 `isElementVisible` 函数

    - 增加 `getBoundingClientRect` 零尺寸检测
    - 保留 `offsetParent` 检测逻辑
    - _Requirements: 1.3, 3.3_

  - [x] 1.2 重构 `calculateTableHeight` 函数

    - 增加 `force` 参数支持
    - 非强制模式下检测元素可见性，不可见则跳过
    - 强制模式下元素不可见时 formHeight 视为 0
    - 保持并发控制逻辑
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.3, 3.1, 4.1, 4.2, 4.3_

  - [x] 1.3 编写 isElementVisible 属性测试
    - **Property 1: 元素可见性检测正确性**
    - **Validates: Requirements 1.3, 3.3**

- [x] 2. 修改调用方组件

  - [x] 2.1 更新 RightTableToolbar.vue 的 toggleSearch 函数

    - 添加 `await nextTick()` 等待 DOM 更新
    - _Requirements: 1.1, 1.2_

  - [x] 2.2 验证 Table/index.vue 的 setTableHeight 函数
    - 确保调用 calculateTableHeight 时传递正确参数
    - _Requirements: 2.1_

- [x] 3. Checkpoint - 确保修改后功能正常

  - 手动测试搜索栏切换场景
  - 手动测试窗口大小变化场景
  - 确保所有现有测试通过

- [x] 4. 编写属性测试

  - [x] 4.1 编写搜索栏可见性变化属性测试

    - **Property 2: 搜索栏可见性变化时的高度计算**
    - **Validates: Requirements 1.1, 1.2**

  - [x] 4.2 编写强制计算模式属性测试

    - **Property 3: 强制计算模式行为**
    - **Validates: Requirements 2.1, 2.2**

  - [x] 4.3 编写非强制计算跳过逻辑属性测试

    - **Property 4: 非强制计算的跳过逻辑**
    - **Validates: Requirements 2.3, 3.1**

  - [x] 4.4 编写并发控制属性测试

    - **Property 5: 并发控制正确性**
    - **Validates: Requirements 4.1, 4.2, 4.3**

  - [x] 4.5 编写 keep-alive 激活属性测试
    - **Property 6: keep-alive 激活后的计算**
    - **Validates: Requirements 3.2**

- [x] 5. Final Checkpoint - 确保所有测试通过
  - 运行 `pnpm test` 确保所有测试通过
  - 如有问题请咨询用户

## Notes

- 每个任务引用具体需求以便追溯
- 属性测试使用 fast-check 库
- 测试文件位于 `tests/unit/useTableHeight.test.ts`
