/*
 * @Date: 2025-11-04 17:25:51
 * @LastEditTime: 2025-12-10 16:51:56
 * @FilePath: /ruoyi/PageTemplate/src/Table/utils/tableWidth.ts
 * @Description: 计算表格宽度
 */

/**
 * 检查元素是否在视口内
 *
 * @description 通过 getBoundingClientRect 判断元素是否可见
 *
 * @param el - 要检查的 HTML 元素
 * @returns 元素在视口内返回 true
 */
function isInViewport(el: HTMLElement): boolean {
  if (typeof window === "undefined") return false;

  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight;
  const vw = window.innerWidth || document.documentElement.clientWidth;

  return (
    rect.width > 0 &&
    rect.height > 0 &&
    rect.bottom > 0 &&
    rect.right > 0 &&
    rect.top < vh &&
    rect.left < vw
  );
}

// 当元素进入视口时执行回调（只触发一次）
function observeUntilVisible(
  element: HTMLElement,
  callback: () => void
): () => void {
  if (typeof window === "undefined") return () => {};

  if (isInViewport(element)) {
    callback();
    return () => {};
  }

  // 优先使用 IntersectionObserver
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          callback();
          observer.disconnect();
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }

  // 降级：监听 scroll/resize
  let isListening = false;
  const win = window as Window;

  const checkVisibility = () => {
    if (isInViewport(element)) {
      callback();
      cleanup();
    }
  };

  const cleanup = () => {
    if (isListening) {
      win.removeEventListener("scroll", checkVisibility, true);
      win.removeEventListener("resize", checkVisibility, true);
      isListening = false;
    }
  };

  win.addEventListener("scroll", checkVisibility, {
    capture: true,
    passive: true,
  });
  win.addEventListener("resize", checkVisibility, {
    capture: true,
    passive: true,
  });
  isListening = true;
  checkVisibility();

  return cleanup;
}

/**
 * 计算表格容器宽度
 *
 * @description 根据页面布局计算表格可用宽度，
 * 优先从 tab-keepalive-layout-box 获取，否则从 app-main 获取
 *
 * @returns 表格容器宽度（像素）
 */
function calculateTableWidth(): number {
  const keepaliveBox = document.getElementById("tab-keepalive-layout-box");
  if (keepaliveBox) {
    const keepaliveSon = document.getElementById("tab-keepalive-layout-son");
    const sonWidth = keepaliveSon?.clientWidth ?? 0;
    return Math.max(0, keepaliveBox.clientWidth - sonWidth);
  }

  const appMain = document.getElementById("app-main");
  return appMain ? Math.max(0, appMain.clientWidth) : 0;
}

/**
 * 批量处理并发请求的状态
 * @description 用于合并多个并发的宽度获取请求，避免重复观察
 * @internal
 */
const state = {
  cleanup: null as (() => void) | null,
  resolvers: [] as Array<(width: number) => void>,
  target: null as HTMLElement | null,
};

/**
 * 获取表格宽度（等待元素进入视口后测量）
 *
 * @description 异步获取表格宽度，如果目标元素不在视口内，
 * 会等待元素进入视口后再返回宽度。支持并发请求合并
 *
 * @returns Promise<number> 表格宽度（像素）
 *
 * @example
 * ```ts
 * // 等待元素可见后获取宽度
 * const width = await getAppTableWidthWhenVisible();
 * ```
 */
export async function getAppTableWidthWhenVisible(): Promise<number> {
  if (typeof window === "undefined") return 0;

  const target =
    document.getElementById("tab-keepalive-layout-box") ||
    document.getElementById("app-main");
  if (!target) return 0;

  if (isInViewport(target)) {
    return calculateTableWidth();
  }

  // 目标元素改变时清理旧观察
  if (state.target && state.target !== target) {
    state.cleanup?.();
    state.cleanup = null;
    state.target = null;
    state.resolvers = [];
  }

  // 创建新观察
  if (!state.cleanup) {
    state.target = target;
    state.cleanup = observeUntilVisible(target, () => {
      const width = calculateTableWidth();
      state.resolvers.forEach((resolve) => resolve(width));
      state.cleanup = null;
      state.target = null;
      state.resolvers = [];
    });
  }

  return new Promise<number>((resolve) => {
    state.resolvers.push(resolve);
  });
}

/**
 * 同步获取表格宽度（不等待视口）
 *
 * @description 立即返回当前表格容器宽度，不等待元素进入视口
 *
 * @returns 表格宽度（像素），元素不存在时返回 0
 *
 * @example
 * ```ts
 * const width = getAppTableWidth();
 * ```
 */
export function getAppTableWidth(): number {
  if (typeof window === "undefined") return 0;
  return calculateTableWidth();
}
