/**
 * @file 表格高度管理 Hook
 * @description 单实例模式，在 PageTemplate 和 Table 组件间共享表格高度状态
 * @module shared/hooks/useTableHeight
 */
import {
  ref,
  watch,
  nextTick,
  onMounted,
  onActivated,
  onDeactivated,
  onBeforeUnmount,
  getCurrentInstance,
  type Ref,
} from "vue";
import { usePageTemplateConfig } from "@/components/PageTemplate/config";

/** 其他高度偏移量获取函数（模块级共享） */
let getShareOtherHeight: () => number = () => 0;

// ============================================================
// 滚动条工具函数
// ============================================================

/**
 * 获取滚动条宽度
 * @description 计算浏览器滚动条的宽度，用于补偿滚动条出现/消失导致的布局偏移
 */
function getScrollbarWidth(): number {
  return window.innerWidth - document.documentElement.clientWidth;
}

/**
 * 锁定滚动条状态
 * @description 在高度计算期间临时锁定滚动条，防止抖动
 */
function lockScrollbar(): () => void {
  const scrollbarWidth = getScrollbarWidth();
  const html = document.documentElement;
  const originalOverflow = html.style.overflowY;
  const originalPaddingRight = html.style.paddingRight;

  // 强制显示滚动条并补偿宽度
  if (scrollbarWidth > 0) {
    html.style.overflowY = "scroll";
  }

  // 返回解锁函数
  return () => {
    html.style.overflowY = originalOverflow;
    html.style.paddingRight = originalPaddingRight;
  };
}

/**
 * 表格高度 Hook 返回类型
 */
export interface TableHeightState {
  /** 表格高度 */
  tableHeight: Ref<number>;
  /** 搜索表单引用 */
  queryFormRef: Ref<any>;
  /** 是否显示搜索 */
  showSearch: Ref<boolean>;
  /** 高度是否已计算完成（用于避免初始渲染闪烁） */
  isHeightReady: Ref<boolean>;
  /** 手动触发高度计算 */
  calculateTableHeight: () => Promise<void>;
  /** 防抖计算高度 */
  debouncedCalculateHeight: (delay?: number) => void;
  /** 预计算并设置表格高度（用于展开/收起前同步设置） */
  preCalculateHeight: (extraFormHeight: number) => void;
}

// ============================================================
// 共享状态（模块级单例）
// ============================================================

/**
 * 同步计算初始高度（用于避免闪烁）
 * 在表单渲染前，先用 formHeight=0 计算一个初始高度
 */
function getInitialHeight(): number {
  try {
    const { dependencies } = usePageTemplateConfig();
    if (dependencies.calculateHeight) {
      return Math.max(
        dependencies.calculateHeight(0, getShareOtherHeight()),
        200
      );
    }
  } catch {
    // 配置未就绪时使用默认值
  }
  return 500;
}

/** 响应式状态 - 所有组件共享 */
const tableHeight = ref<number>(getInitialHeight());
const queryFormRef = ref<any>(null);
const showSearch = ref<boolean>(true);
/** 高度是否已精确计算完成 */
const isHeightReady = ref<boolean>(false);

/** 引用计数 - 追踪有多少组件正在使用 */
let refCount = 0;

/** 防抖计时器 */
let heightCalculationTimer: number | null = null;

/** ResizeObserver 实例 */
let formResizeObserver: ResizeObserver | null = null;

/** watch 停止函数 */
let stopWatchers: (() => void)[] = [];

/** 跳过下一次自动计算的标志（用于预计算后避免重复计算） */
let skipNextCalculation = false;
let skipCalculationTimer: number | null = null;

// ============================================================
// 核心函数
// ============================================================

/**
 * 计算表格高度
 * @description 在计算期间锁定滚动条，防止滚动条出现/消失导致的页面抖动
 */
const calculateTableHeight = async () => {
  // 锁定滚动条状态
  const unlockScrollbar = lockScrollbar();

  await nextTick();

  const { dependencies } = usePageTemplateConfig();
  const userCalculateHeight = dependencies.calculateHeight;

  // 获取搜索表单高度
  // queryFormRef 可能是原生 DOM 元素或 Vue 组件实例
  const refValue = queryFormRef.value;
  const formHeight = refValue?.offsetHeight ?? refValue?.$el?.offsetHeight ?? 0;

  // 如果用户配置了计算函数，调用它
  if (userCalculateHeight) {
    const height = userCalculateHeight(formHeight, getShareOtherHeight());
    tableHeight.value = Math.max(height, 200);
    // 标记高度已计算完成
    isHeightReady.value = true;
  }

  // 延迟解锁滚动条，确保 DOM 更新完成
  await nextTick();
  unlockScrollbar();
};

/**
 * 防抖计算高度
 */
const debouncedCalculateHeight = (delay: number = 100) => {
  // 如果设置了跳过标志，则不执行计算
  if (skipNextCalculation) {
    return;
  }

  if (heightCalculationTimer !== null) {
    clearTimeout(heightCalculationTimer);
  }
  heightCalculationTimer = window.setTimeout(() => {
    calculateTableHeight();
    heightCalculationTimer = null;
  }, delay);
};

/**
 * 预计算并设置表格高度（同步）
 * @description 用于展开/收起前，先计算新高度并设置，避免内容高度变化导致的抖动
 * @param extraFormHeight - 额外的表单高度变化量（正数表示增加，负数表示减少）
 */
const preCalculateHeight = (extraFormHeight: number) => {
  const { dependencies } = usePageTemplateConfig();
  const userCalculateHeight = dependencies.calculateHeight;

  if (!userCalculateHeight) return;

  // 获取当前搜索表单高度
  const refValue = queryFormRef.value;
  const currentFormHeight =
    refValue?.offsetHeight ?? refValue?.$el?.offsetHeight ?? 0;

  // 计算新的表单高度
  const newFormHeight = currentFormHeight + extraFormHeight;

  // 同步设置新的表格高度
  const height = userCalculateHeight(newFormHeight, getShareOtherHeight());
  tableHeight.value = Math.max(height, 200);

  // 设置跳过标志，避免 ResizeObserver 触发的重复计算
  skipNextCalculation = true;

  // 清理之前的计时器
  if (skipCalculationTimer !== null) {
    clearTimeout(skipCalculationTimer);
  }

  // 300ms 后恢复自动计算
  skipCalculationTimer = window.setTimeout(() => {
    skipNextCalculation = false;
    skipCalculationTimer = null;
  }, 300);
};

/**
 * 窗口大小变化处理
 */
const handleResize = () => {
  debouncedCalculateHeight(150);
};

/**
 * 锁定页面滚动条（始终显示）
 * @description 在组件挂载时锁定，卸载时恢复，防止展开/收起时滚动条抖动
 */
let originalHtmlOverflow: string = "";

function lockPageScrollbar() {
  const html = document.documentElement;
  originalHtmlOverflow = html.style.overflowY;
  html.style.overflowY = "scroll";
}

function unlockPageScrollbar() {
  const html = document.documentElement;
  html.style.overflowY = originalHtmlOverflow;
}

/**
 * 初始化事件监听和 watchers
 */
function setupListeners() {
  // 锁定页面滚动条，防止展开/收起时抖动
  lockPageScrollbar();

  // 添加 resize 监听
  window.addEventListener("resize", handleResize);

  // 监听搜索表单显示状态变化
  const stopShowSearchWatch = watch(showSearch, () => {
    debouncedCalculateHeight(100);
  });

  // 监听搜索表单元素变化（用于 ResizeObserver）
  // queryFormRef 可能是原生 DOM 元素或 Vue 组件实例
  const stopQueryFormWatch = watch(
    () => queryFormRef.value,
    (refValue) => {
      // 清理旧的观察器
      if (formResizeObserver) {
        formResizeObserver.disconnect();
        formResizeObserver = null;
      }

      // 获取实际的 DOM 元素
      const formElement = refValue?.$el ?? refValue;

      // 如果表单元素存在，创建新的观察器
      if (formElement instanceof Element) {
        formResizeObserver = new ResizeObserver(() => {
          debouncedCalculateHeight(100);
        });
        formResizeObserver.observe(formElement);
      }
    },
    { immediate: true }
  );

  stopWatchers = [stopShowSearchWatch, stopQueryFormWatch];

  // 初始计算
  debouncedCalculateHeight(100);
}

/**
 * 清理事件监听和 watchers
 */
function cleanupListeners() {
  // 解锁页面滚动条
  unlockPageScrollbar();

  // 移除 resize 监听
  window.removeEventListener("resize", handleResize);

  // 清理计时器
  if (heightCalculationTimer !== null) {
    clearTimeout(heightCalculationTimer);
    heightCalculationTimer = null;
  }

  // 清理 ResizeObserver
  if (formResizeObserver) {
    formResizeObserver.disconnect();
    formResizeObserver = null;
  }

  // 停止所有 watchers
  stopWatchers.forEach((stop) => stop());
  stopWatchers = [];
}

// ============================================================
// 导出 Hook
// ============================================================

/**
 * 表格高度管理 Hook
 *
 * @description 单实例模式，确保 PageTemplate 和 Table 组件共享同一份高度状态。
 * 使用引用计数管理生命周期，避免内存泄漏。
 *
 * 内置功能：
 * - 响应式高度计算
 * - 窗口 resize 监听
 * - 搜索表单高度变化监听（ResizeObserver）
 * - 防抖处理
 * - 自动生命周期管理
 *
 * @example
 * ```ts
 * // 在 PageTemplate 或 Table 中使用
 * const { tableHeight, calculateTableHeight, showSearch } = useTableHeight();
 *
 * // 手动触发高度重算
 * await calculateTableHeight();
 * ```
 */
export function useTableHeight(
  otherHeight: number | (() => number) = 0
): TableHeightState {
  // 支持传入函数（用于响应式 props）或直接传值
  // 只有传入非零值时才更新获取函数，避免其他组件调用时覆盖
  if (otherHeight !== 0) {
    getShareOtherHeight =
      typeof otherHeight === "function" ? otherHeight : () => otherHeight;
  }

  const instance = getCurrentInstance();

  // 只有在组件上下文中才注册生命周期
  if (instance) {
    onMounted(() => {
      refCount++;
      // 第一个组件挂载时初始化监听
      if (refCount === 1) {
        setupListeners();
      } else {
        // 后续组件挂载时也触发一次计算
        debouncedCalculateHeight(100);
      }
    });

    onActivated(() => {
      // keep-alive 激活时重新计算
      debouncedCalculateHeight(100);
    });

    onDeactivated(() => {
      // keep-alive 停用时可以暂停监听（可选优化）
    });

    onBeforeUnmount(() => {
      refCount--;
      // 最后一个组件卸载时清理监听
      if (refCount === 0) {
        cleanupListeners();
      }
    });
  }

  return {
    tableHeight,
    queryFormRef,
    showSearch,
    isHeightReady,
    calculateTableHeight,
    debouncedCalculateHeight,
    preCalculateHeight,
  };
}

/**
 * 重置表格高度状态（用于测试）
 */
export function resetTableHeightState(): void {
  // 清理监听
  cleanupListeners();

  // 重置状态
  tableHeight.value = 500;
  queryFormRef.value = null;
  showSearch.value = true;
  isHeightReady.value = false;
  refCount = 0;
}
