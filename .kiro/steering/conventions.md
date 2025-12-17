# 代码规范

## 文件命名

- **组件文件**：PascalCase，如 `FormDialog.vue`、`SearchForm.vue`
- **Hook 文件**：camelCase，以 `use` 开头，如 `useDialog.ts`、`useState.ts`
- **工具函数**：camelCase，如 `defineHelpers.ts`、`downloadFile.ts`
- **类型文件**：camelCase，如 `component.ts`、`hooks.ts`
- **配置文件**：camelCase，如 `config.ts`

## Vue 组件规范

### `<script setup>` 顺序

```vue
<script lang="ts" setup>
// 1. 导入
import { ref, computed, inject, provide, onMounted } from "vue";
import type { SomeType } from "@/types";

// 2. Props 定义
const props = withDefaults(defineProps<{...}>(), {...});

// 3. Emits 定义
const emit = defineEmits([...]);

// 4. 注入/提供
const pageData = inject("pageData");
provide("formItemSize", formItemSize);

// 5. 响应式状态
const visible = ref(false);
const formData = ref({});

// 6. 计算属性
const actualConfig = computed(() => {...});

// 7. 方法定义
function handleSubmit() {...}

// 8. 暴露方法
defineExpose<ExposedType>({...});

// 9. 生命周期
onMounted(() => {...});
</script>
```

### Props 定义

使用 `withDefaults` + 泛型语法：

```typescript
const props = withDefaults(
  defineProps<{
    title?: string;
    visible?: boolean;
  }>(),
  {
    title: "",
    visible: false,
  }
);
```

## TypeScript 规范

### 类型定义

- 接口使用 `interface`，联合类型使用 `type`
- 类型文件放在 `src/types/` 目录
- 公开类型统一从 `src/types/index.ts` 导出

### 类型注释

````typescript
/**
 * @file 文件描述
 * @description 详细说明
 * @module 模块名
 */

/**
 * 函数描述
 * @param paramName - 参数说明
 * @returns 返回值说明
 * @example
 * ```typescript
 * // 使用示例
 * ```
 */
````

## 注释风格

- 文件头部使用 JSDoc 块注释
- 函数/类型使用 JSDoc 注释
- 行内注释使用 `//`
- 中文注释优先（面向中文开发者）

## ESLint 规则

- `@typescript-eslint/no-explicit-any`: off（允许 any）
- `vue/multi-word-component-names`: off（允许单词组件名）
- 未使用变量以 `_` 开头可忽略
