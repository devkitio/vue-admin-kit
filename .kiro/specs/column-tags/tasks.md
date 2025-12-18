# 实现计划

- [x] 1. 定义类型

  - [x] 1.1 在 `src/types/component.ts` 中添加 `TagItem`、`TagData`、`TagConfig` 类型定义
    - 导入 Element Plus 的 `TagProps` 类型
    - TagConfig 继承 `Partial<TagProps>` 并添加 `field`、`typeMap`、`propsMap`、`max` 属性
    - _Requirements: 1.1, 2.1, 2.2, 4.1_
  - [x] 1.2 扩展 `ColumnConfigItem` 接口，添加 `tags?: TagConfig` 属性
    - _Requirements: 1.1_

- [x] 2. 实现标签解析工具函数

  - [x] 2.1 创建 `src/components/Table/utils/tagHelpers.ts` 文件
    - 实现 `normalizeTagsData(data: unknown): TagItem[]` 函数
    - 实现 `resolveTagProps(tag: string | TagItem, config: TagConfig): Partial<TagProps>` 函数
    - _Requirements: 3.1, 3.2, 3.3, 3.4_
  - [x]\* 2.2 编写 `normalizeTagsData` 属性测试
    - **Property 4: 数据格式兼容性**
    - **Property 5: 错误容忍性**
    - **Validates: Requirements 3.1, 3.2, 3.3, 3.4**
  - [x]\* 2.3 编写 `resolveTagProps` 属性测试
    - **Property 3: 类型映射正确性**
    - **Validates: Requirements 2.2**

- [x] 3. 实现标签列渲染

  - [x] 3.1 在 `useDictColumns.ts` 中添加 `createTagsRenderer` 函数
    - 检测列配置中的 `tags` 属性
    - 创建 `slots.default` 渲染函数
    - 渲染单元格文本 + ElTag 组件
    - _Requirements: 1.1, 1.2, 1.3_
  - [x] 3.2 在 `enhanceColumn` 函数中集成标签渲染逻辑
    - 当列配置包含 `tags` 时注入渲染函数
    - 处理 `max` 限制和 "+N" 省略显示
    - _Requirements: 4.1, 4.2_
  - [x] 3.3 编写标签渲染单元测试
    - **Property 1: 标签配置触发渲染**
    - **Property 2: 字段读取正确性**
    - **Property 6: 数量限制正确性**
    - **Validates: Requirements 1.1, 1.2, 1.3, 4.1, 4.2**

- [x] 4. Checkpoint - 确保所有测试通过

  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. 导出与文档

  - [x] 5.1 在 `src/types/index.ts` 中导出新类型
    - 导出 `TagItem`、`TagData`、`TagConfig` 类型
    - _Requirements: 1.1_
  - [x] 5.2 更新 `defineColumnsConfig` 类型提示
    - 确保 IDE 能正确提示 `tags` 配置
    - _Requirements: 1.1_

- [x] 6. Final Checkpoint - 确保所有测试通过

  - Ensure all tests pass, ask the user if questions arise.

- [x] 7. Final Checkpoint - 将所有改动同步到 readme 中
  - 在 readme.md 文档中增加此次改动的说明
