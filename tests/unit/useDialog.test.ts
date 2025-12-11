import { describe, it, expect } from "vitest";
import { useDialog } from "@/shared/hooks/useDialog";

describe("useDialog", () => {
  describe("初始化", () => {
    it("应使用默认值初始化", () => {
      const { visible, title } = useDialog();

      expect(visible.value).toBe(false);
      expect(title.value).toBe("");
    });

    it("应使用传入的选项初始化", () => {
      const { visible, title } = useDialog({
        title: "测试标题",
        visible: true,
      });

      expect(visible.value).toBe(true);
      expect(title.value).toBe("测试标题");
    });
  });

  describe("openDialog", () => {
    it("应打开对话框", () => {
      const { visible, openDialog } = useDialog();

      openDialog();

      expect(visible.value).toBe(true);
    });

    it("打开时应可设置新标题", () => {
      const { visible, title, openDialog } = useDialog({ title: "原标题" });

      openDialog("新标题");

      expect(visible.value).toBe(true);
      expect(title.value).toBe("新标题");
    });

    it("不传标题时应保持原标题", () => {
      const { title, openDialog } = useDialog({ title: "原标题" });

      openDialog();

      expect(title.value).toBe("原标题");
    });
  });

  describe("closeDialog", () => {
    it("应关闭对话框", () => {
      const { visible, openDialog, closeDialog } = useDialog();

      openDialog();
      expect(visible.value).toBe(true);

      closeDialog();
      expect(visible.value).toBe(false);
    });
  });

  describe("toggleDialog", () => {
    it("应切换对话框状态", () => {
      const { visible, toggleDialog } = useDialog();

      expect(visible.value).toBe(false);

      toggleDialog();
      expect(visible.value).toBe(true);

      toggleDialog();
      expect(visible.value).toBe(false);
    });
  });

  describe("setTitle", () => {
    it("应设置标题", () => {
      const { title, setTitle } = useDialog();

      setTitle("新标题");

      expect(title.value).toBe("新标题");
    });
  });

  describe("多实例", () => {
    it("多个实例应相互独立", () => {
      const dialog1 = useDialog({ title: "对话框1" });
      const dialog2 = useDialog({ title: "对话框2" });

      dialog1.openDialog();

      expect(dialog1.visible.value).toBe(true);
      expect(dialog2.visible.value).toBe(false);

      dialog2.setTitle("修改后的标题");
      expect(dialog1.title.value).toBe("对话框1");
      expect(dialog2.title.value).toBe("修改后的标题");
    });
  });
});
