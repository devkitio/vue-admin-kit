# 测试规范

## 文件组织

```
tests/
├── unit/                    # 单元测试
│   ├── useDialog.test.ts    # Hook 测试
│   ├── defineHelpers.test.ts # 工具函数测试
│   └── DictManager.test.ts  # 类管理器测试
└── e2e/                     # 端到端测试（占位）
```

## 命名约定

- 测试文件：`{模块名}.test.ts`
- 与源文件同名，如 `useDialog.ts` → `useDialog.test.ts`

## 测试结构

使用 `describe` + `it` 组织，中文描述：

```typescript
import { describe, it, expect, beforeEach, vi } from "vitest";

describe("useDialog", () => {
  describe("初始化", () => {
    it("应使用默认值初始化", () => {
      const { visible, title } = useDialog();
      expect(visible.value).toBe(false);
      expect(title.value).toBe("");
    });

    it("应使用传入的选项初始化", () => {
      const { visible, title } = useDialog({ title: "测试", visible: true });
      expect(visible.value).toBe(true);
      expect(title.value).toBe("测试");
    });
  });

  describe("openDialog", () => {
    it("应打开对话框", () => { ... });
    it("打开时应可设置新标题", () => { ... });
  });
});
```

## 测试模式

### Hook 测试

```typescript
import { useDialog } from "@/shared/hooks/useDialog";

it("应打开对话框", () => {
  const { visible, openDialog } = useDialog();
  openDialog();
  expect(visible.value).toBe(true);
});
```

### 工具函数测试

```typescript
import { showWhen, showAll } from "@/shared/utils/defineHelpers";

it("参数值匹配时应返回 true", () => {
  const condition = showWhen("status", "1");
  const data = { params: { status: "1" } };
  expect(condition(data)).toBe(true);
});
```

### 状态重置

测试前重置单例状态：

```typescript
import { resetDictManager } from "@/shared/utils/DictManager";
import { resetPageTemplateConfig } from "@/components/PageTemplate/config";

beforeEach(() => {
  resetDictManager();
  resetPageTemplateConfig();
});
```

### 异步测试

使用 `vi.waitFor` 等待异步操作：

```typescript
it("应返回字典标签", async () => {
  manager.set("sys_status", [{ label: "启用", value: "1" }]);
  const label = useDictLabel("sys_status", "1");

  await vi.waitFor(() => {
    expect(label.value).toBe("启用");
  });
});
```

## 运行测试

```bash
pnpm test             # 运行所有测试
pnpm test:watch       # 监听模式
pnpm test:coverage    # 生成覆盖率报告
```

## 覆盖范围

优先测试：

- 工具函数（`src/shared/utils/`）
- Hooks（`src/shared/hooks/`、`src/components/*/hooks/`）
- 配置处理逻辑

暂不测试：

- Vue 组件渲染（需要更复杂的设置）
- 依赖外部 API 的功能
