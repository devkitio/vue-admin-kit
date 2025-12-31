# Implementation Plan: el-card 高度计算修复

## Overview

修复 PageTemplate 组件中 el-card 组件高度计算问题，通过新增 `tableCardPadding` 配置选项，在计算表格高度时减去 el-card 的 padding 高度。同时修复 `otherHeight` 参数未被正确传递的问题。

## Tasks

- [x] 1. 修改 useTableHeight Hook

  - [x] 1.1 扩展 UseTableHeightOptions 接口

    - 新增 `tableCardPadding` 可选配置项
    - 支持 `number` 或 `() => number` 类型
    - _Requirements: 2.3_

  - [x] 1.2 修改 useTableHeight 函数实现

    - 解析 `tableCardPadding` 配置
    - 在 `calculateTableHeight` 中减去 tableCardPadding
    - 确保负数时视为 0
    - _Requirements: 2.1, 2.2_

  - [x] 1.3 编写 tableCardPadding 属性测试
    - **Property 2: 表格区域高度计算正确性**
    - **Validates: Requirements 2.1, 2.2, 2.3**

- [x] 2. 修改 PageTemplate 组件

  - [x] 2.1 计算 tableCardPadding 值

    - 根据 `showTableCard` 计算 padding 值
    - el-card 默认 padding 为 40px（上下各 20px）
    - _Requirements: 2.1_

  - [x] 2.2 传递 tableCardPadding 给 useTableHeight
    - 在创建 tableHeightState 时传入配置
    - _Requirements: 2.1_

- [x] 3. Checkpoint - 确保修改后功能正常

  - 运行现有测试确保不破坏现有功能
  - 手动测试 tableCard: true 场景
  - 手动测试 tableCard: false 场景

- [x] 4. 编写属性测试

  - [x] 4.1 编写搜索区域高度计算属性测试

    - **Property 1: 搜索区域高度计算正确性**
    - **Validates: Requirements 1.1, 1.2, 1.3**

  - [x] 4.2 编写向后兼容性属性测试
    - **Property 3: 向后兼容性**
    - **Validates: Requirements 4.1, 4.2, 4.3**

- [x] 5. Final Checkpoint - 确保所有测试通过

  - 运行 `pnpm test` 确保所有测试通过
  - 如有问题请咨询用户

- [ ] 6. 修复 otherHeight 参数传递

  - [ ] 6.1 扩展 tableOptions 类型定义

    - 在 TableOptions 接口中添加 otherHeight 属性
    - 支持 `number` 或 `() => number` 类型
    - _Requirements: 5.1_

  - [ ] 6.2 修改 PageTemplate 组件传递 otherHeight

    - 从 pageData.tableOptions.otherHeight 获取配置
    - 传递给 useTableHeight hook
    - _Requirements: 5.1, 5.2, 5.3_

  - [ ] 6.3 移除 Table 组件中未使用的 otherHeight prop

    - 删除 props 中的 otherHeight 定义
    - _Requirements: 5.4_

  - [ ] 6.4 编写 otherHeight 参数传递属性测试
    - **Property 4: otherHeight 参数传递正确性**
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.5**

- [ ] 7. Final Checkpoint - 确保所有测试通过
  - 运行 `pnpm test` 确保所有测试通过
  - 如有问题请咨询用户

## Notes

- 每个任务引用具体需求以便追溯
- 属性测试使用 fast-check 库
- 测试文件位于 `tests/unit/useTableHeight.test.ts`
- 所有测试任务均为必需
