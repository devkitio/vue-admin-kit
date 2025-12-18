import { describe, it, expect, vi, beforeEach } from "vitest";
import { useConfirmAction, confirmAction, createStatusToggle } from "@/shared/utils/actionHelpers";
import { ElMessageBox, ElMessage } from "element-plus";

// Mock Element Plus 组件
vi.mock("element-plus", () => ({
  ElMessageBox: {
    confirm: vi.fn(),
  },
  ElMessage: {
    success: vi.fn(),
  },
}));

describe("actionHelpers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("useConfirmAction", () => {
    const { confirmAction: runConfirm } = useConfirmAction();

    it("确认后应执行 action 并显示成功消息", async () => {
      // 模拟用户点击确定
      (ElMessageBox.confirm as any).mockResolvedValue("confirm");
      const action = vi.fn().mockResolvedValue("ok");

      const result = await runConfirm("Are you sure?", action, "Done");

      expect(ElMessageBox.confirm).toHaveBeenCalledWith("Are you sure?", "提示", expect.any(Object));
      expect(action).toHaveBeenCalled();
      expect(ElMessage.success).toHaveBeenCalledWith("Done");
      expect(result).toBe(true);
    });

    it("用户取消时应返回 false 且不执行 action", async () => {
      // 模拟用户点击取消
      (ElMessageBox.confirm as any).mockRejectedValue("cancel");
      const action = vi.fn();

      const result = await runConfirm("Are you sure?", action);

      expect(action).not.toHaveBeenCalled();
      expect(result).toBe(false);
    });

    it("action 执行失败时会抛出异常 (因为内部没捕获 action 的错误)", async () => {
      (ElMessageBox.confirm as any).mockResolvedValue("confirm");
      const action = vi.fn().mockRejectedValue(new Error("Fail"));

      // 原代码中 await action() 如果抛错，会在 try/catch 中被捕获返回 false 吗？
      // 让我们看源码: try { await confirm... await action... } catch { return false }
      // 是的，action 的错误也会被捕获并返回 false
      
      const result = await runConfirm("Are you sure?", action);
      expect(result).toBe(false);
    });

    it("设置为 false 时不显示成功消息", async () => {
      (ElMessageBox.confirm as any).mockResolvedValue("confirm");
      const action = vi.fn().mockResolvedValue("ok");

      await runConfirm("Msg", action, false);
      expect(ElMessage.success).not.toHaveBeenCalled();
    });
  });

  describe("confirmAction (standalone)", () => {
    it("应作为便捷函数正常工作", async () => {
      (ElMessageBox.confirm as any).mockResolvedValue("confirm");
      const action = vi.fn().mockResolvedValue("ok");

      const result = await confirmAction("Sure?", action);
      expect(result).toBe(true);
    });
  });

  describe("createStatusToggle", () => {
    it("应创建并执行状态切换", async () => {
      (ElMessageBox.confirm as any).mockResolvedValue("confirm");
      const updateApi = vi.fn().mockResolvedValue("updated");
      const refreshFn = vi.fn();

      const toggle = createStatusToggle(updateApi, refreshFn);
      const result = await toggle(1, "1", "Enable?");

      expect(updateApi).toHaveBeenCalledWith({ id: 1, status: "1" });
      expect(refreshFn).toHaveBeenCalled();
      expect(result).toBe(true);
    });
  });
});
