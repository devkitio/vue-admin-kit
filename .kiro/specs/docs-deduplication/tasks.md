# Implementation Plan: 文档重构

## Overview

本任务列表将文档重构工作分解为可执行的步骤，按照"验证代码导出 → 重构 sub-components.md → 重构 exports.md → 验证链接"的顺序进行。

## Tasks

- [x] 1. 验证代码导出与文档一致性

  - [x] 1.1 分析 src/index.ts 提取所有导出项
    - 提取组件、Hooks、工具函数、类型的完整列表
    - 生成导出项清单用于后续对比
    - _Requirements: 7.1, 7.2_
  - [x] 1.2 对比 exports.md 与代码导出，标记差异
    - 找出文档有但代码没有的项目
    - 找出代码有但文档没有的项目
    - _Requirements: 7.1, 7.2_

- [x] 2. 重构 sub-components.md 消除重复

  - [x] 2.1 删除"表单控件详解"章节
    - 删除 Input、Number、Select、Date、Radio、Upload、UploadCard、Line、DictTag、SafeHtml 的详细示例
    - _Requirements: 1.1, 1.3_
  - [x] 2.2 更新表单控件列表，添加链接
    - 在表单控件表格中添加"详见"链接指向 form-controls.md
    - _Requirements: 1.2, 2.3_
  - [x] 2.3 保留弹窗组件和工具函数详解
    - 确认 FormDialog、DetailDialog、Drawer、FileListDialog 详解保留
    - 确认 downloadFile、useTableHeightEmitter 说明保留
    - _Requirements: 3.1, 3.2_
  - [x] 2.4 添加弹窗组件的独立文档链接
    - 为有独立文档页面的弹窗组件添加链接引用
    - _Requirements: 3.3_

- [x] 3. Checkpoint - 确认 sub-components.md 重构完成

  - 确认重复内容已删除，链接已添加
  - 如有问题请提出

- [x] 4. 重构 exports.md 优化分组和链接

  - [x] 4.1 重新组织组件分组
    - 按核心组件、弹窗组件、表单控件、辅助组件分组
    - 为每个组件添加正确的文档链接
    - _Requirements: 4.1, 4.2, 5.1_
  - [x] 4.2 重新组织 Hooks 分组
    - 按状态管理、字典相关、表格相关等分组
    - 为每个 Hook 添加正确的文档链接
    - _Requirements: 4.1, 4.2, 5.1_
  - [x] 4.3 重新组织工具函数分组
    - 优化现有分组结构
    - 为有详细文档的函数添加链接
    - _Requirements: 4.1, 4.2, 5.1_
  - [x] 4.4 重新组织类型导出分组
    - 优化类型分组结构
    - 为有详细文档的类型添加链接
    - _Requirements: 4.1, 4.2, 5.2_
  - [x] 4.5 补充缺失的导出项
    - 根据 1.2 的对比结果，添加文档中缺失的导出项
    - _Requirements: 7.1_
  - [x] 4.6 移除不存在的导出项
    - 根据 1.2 的对比结果，移除代码中不存在的项目
    - _Requirements: 7.2_

- [x] 5. Checkpoint - 确认 exports.md 重构完成

  - 确认分组合理，链接完整
  - 如有问题请提出

- [x] 6. 验证链接有效性

  - [x] 6.1 验证组件链接
    - 检查所有组件链接目标文件存在
    - 检查锚点链接目标章节存在
    - _Requirements: 6.1, 6.2, 6.3_
  - [x] 6.2 验证 Hooks 和工具函数链接
    - 检查所有 Hooks 链接目标存在
    - 检查所有工具函数链接目标存在
    - _Requirements: 6.3_
  - [x] 6.3 验证类型链接
    - 检查所有类型链接目标存在
    - _Requirements: 6.3_
  - [x] 6.4 修复发现的死链接
    - 修复或移除无效链接
    - _Requirements: 6.4_

- [x] 7. Final Checkpoint - 确认所有任务完成
  - 确认文档重复已消除
  - 确认分组结构合理
  - 确认链接全部有效
  - 确认文档与代码一致

## Notes

- 任务按顺序执行，每个 Checkpoint 需要确认后再继续
- 重构过程中如发现代码与文档不一致，以代码为准
- 保持现有文档的格式风格一致性
