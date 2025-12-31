/**
 * @file 表格高度管理 Hook
 * @description 管理 PageTemplate 和 Table 组件间的表格高度状态
 * @module shared/hooks/useTableHeight
 */
import {
  ref,
  watch,
  nextTick,
  onMounted,
  onBeforeUnmount,
  getCurrentInstance,
  type Ref,
} from "vue";
import { usePageTemplateConfig } from "@/components/PageTemplate/config";

// ============================================================
// 类型定义
// ============================================================

/**
 * useTableHeight 配置选项
 */
export interface UseTableHeightOptions {
  /**
   * 其他高度偏移量（用于补偿额外的 UI 元素高度）
   */
  otherHeight?: number | (() => number);

  /**
   * 表格区域 el-card 的 padding 高度
   * 当 tableCard: true 时，需要从表格高度中减去此值
   * 默认值：0（不减去）
   * Element Plus el-card 默认 padding 为 20px（上下各 20px，共 40px）
   */
  tableCardPadding?: number | (() => number);
}

/**
 * 表格高度状态
 */
export interface TableHeightState {
  /** 表格高度 */
  tableHeight: Ref<number>;
  /** 搜索表单引用 */
  queryFormRef: Ref<HTMLElement | null>;
  /** 是否显示搜索 */
  showSearch: Ref<boolean>;
  /** 高度是否已计算完成 */
  isHeightReady: Ref<boolean>;
  /** 手动触发高度计算 */
  calculateTableHeight: () => Promise<void>;
  /** 防抖计算高度 */
  debouncedCalculateHeight: (delay?: number) => void;
  /** 预计算并设置表格高度 */
  preCalculateHeight: (extraFormHeight: number) => void;
  /** 设置激活状态（keep-alive 场景） */
  setActive: (active: boolean) => void;
}

// ============================================================
// 工具函数
// ============================================================

/**
 * 锁定滚动条状态（计算期间临时锁定，避免抖动）
 */
function lockScrollbar(): () => void {
  const html = document.documentElement;
  const originalOverflow = html.style.overflowY;
  const scrollbarWidth =
    window.innerWidth - document.documentElement.clientWidth;

  if (scrollbarWidth > 0) {
    html.style.overflowY = "scroll";
  }

  return () => {
    html.style.overflowY = originalOverflow;
  };
}

/**
 * 检查元素是否可见（用于 v-show 和 keep-alive 场景）
 * @param el - 要检查的 HTML 元素
 * @returns 元素是否可见
 */
export function isElementVisible(el: HTMLElement | null): boolean {
  if (!el) return false;

  // 1. 使用 getBoundingClientRect 检测零尺寸（处理 v-show 隐藏的情况）
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;

  // 2. 检查 offsetParent（处理 display:none 或祖先元素隐藏的情况）
  // 注意：body 和 html 元素的 offsetParent 为 null，但它们是可见的
  if (
    el.offsetParent === null &&
    el !== document.body &&
    el !== document.documentElement
  ) {
    return false;
  }

  return true;
}

/**
 * 获取初始高度
 */
function getInitialHeight(
  getOtherHeight: () => number,
  getTableCardPadding: () => number
): number {
  try {
    const { dependencies } = usePageTemplateConfig();
    if (dependencies.calculateHeight) {
      const height = dependencies.calculateHeight(0, getOtherHeight());
      // 减去 tableCard 的 padding 高度
      const finalHeight = height - getTableCardPadding();
      return Math.max(finalHeight, 200);
    }
  } catch {
    // 配置未就绪时使用默认值
  }
  return 500;
}

// ============================================================
// 导出 Hook
// ============================================================

/**
 * 表格高度管理 Hook
 *
 * @description 创建独立的表格高度状态，每次调用返回新的状态实例
 *
 * @example
 * ```ts
 * // 在 PageTemplate 中创建状态
 * const heightState = useTableHeight();
 * provide('tableHeightState', heightState);
 *
 * // 在 Table 中使用状态
 * const heightState = inject('tableHeightState');
 * ```
 */
export function useTableHeight(
  options?: UseTableHeightOptions
): TableHeightState {
  const otherHeight = options?.otherHeight ?? 0;
  const getOtherHeight =
    typeof otherHeight === "function" ? otherHeight : () => otherHeight;

  // 解析 tableCardPadding 配置
  const tableCardPadding = options?.tableCardPadding ?? 0;
  const getTableCardPadding = () => {
    try {
      const value =
        typeof tableCardPadding === "function"
          ? tableCardPadding()
          : tableCardPadding;
      // 确保负数时视为 0
      return Math.max(value, 0);
    } catch {
      // 函数抛出异常时使用默认值 0
      return 0;
    }
  };

  // 创建响应式状态
  const tableHeight = ref<number>(
    getInitialHeight(getOtherHeight, getTableCardPadding)
  );
  const queryFormRef = ref<HTMLElement | null>(null);
  const showSearch = ref<boolean>(true);
  const isHeightReady = ref<boolean>(false);

  // 内部状态
  let heightCalculationTimer: number | null = null;
  let formResizeObserver: ResizeObserver | null = null;
  let stopWatchers: (() => void)[] = [];
  let skipNextCalculation = false;
  let skipCalculationTimer: number | null = null;
  let lastFormHeight = -1;
  let isCalculating = false; // 防止并发计算

  /**
   * 计算表格高度
   * @param force - 是否强制计算（忽略缓存和可见性检查）
   */
  async function calculateTableHeight(force: boolean = false): Promise<void> {
    // 防止并发计算
    if (isCalculating) return;

    const refValue = queryFormRef.value;
    const elementVisible = isElementVisible(refValue);

    // 非强制计算时，如果元素存在但不可见则跳过
    if (!force && refValue && !elementVisible) {
      return;
    }

    // 计算 formHeight：如果元素不可见（如 v-show 隐藏），formHeight 视为 0
    const formHeight = elementVisible ? refValue?.offsetHeight ?? 0 : 0;

    // 如果表单高度没变且非强制计算，跳过计算（减少不必要的调用）
    if (!force && lastFormHeight === formHeight && isHeightReady.value) {
      return;
    }

    isCalculating = true;

    const unlockScrollbar = lockScrollbar();
    await nextTick();

    const { dependencies } = usePageTemplateConfig();
    const userCalculateHeight = dependencies.calculateHeight;

    if (userCalculateHeight) {
      const height = userCalculateHeight(formHeight, getOtherHeight());
      // 减去 tableCard 的 padding 高度
      const finalHeight = height - getTableCardPadding();
      tableHeight.value = Math.max(finalHeight, 200);
      isHeightReady.value = true;
      lastFormHeight = formHeight;
    }

    await nextTick();
    unlockScrollbar();
    isCalculating = false;
  }

  /**
   * 设置激活状态（keep-alive 场景）
   */
  function setActive(_active: boolean): void {
    // 保留接口兼容性，但不再使用 isActive 标志
  }

  /**
   * 防抖计算高度
   */
  function debouncedCalculateHeight(
    delay: number = 100,
    force: boolean = false
  ): void {
    if (skipNextCalculation && !force) {
      return;
    }

    if (heightCalculationTimer !== null) {
      clearTimeout(heightCalculationTimer);
    }

    heightCalculationTimer = window.setTimeout(() => {
      calculateTableHeight(force);
      heightCalculationTimer = null;
    }, delay);
  }

  /**
   * 预计算高度（用于展开/收起前同步设置）
   */
  function preCalculateHeight(extraFormHeight: number): void {
    const { dependencies } = usePageTemplateConfig();
    const userCalculateHeight = dependencies.calculateHeight;

    if (!userCalculateHeight) return;

    const currentFormHeight = queryFormRef.value?.offsetHeight ?? 0;
    const newFormHeight = currentFormHeight + extraFormHeight;

    const height = userCalculateHeight(newFormHeight, getOtherHeight());
    // 减去 tableCard 的 padding 高度
    const finalHeight = height - getTableCardPadding();
    tableHeight.value = Math.max(finalHeight, 200);
    lastFormHeight = newFormHeight;

    skipNextCalculation = true;

    if (skipCalculationTimer !== null) {
      clearTimeout(skipCalculationTimer);
    }

    skipCalculationTimer = window.setTimeout(() => {
      skipNextCalculation = false;
      skipCalculationTimer = null;
    }, 300);
  }

  /**
   * 初始化事件监听
   */
  function setupListeners(): void {
    const handleResize = () => debouncedCalculateHeight(150, true);
    window.addEventListener("resize", handleResize);

    const stopShowSearchWatch = watch(showSearch, () => {
      debouncedCalculateHeight(100, true);
    });

    // 监听 queryFormRef 变化，设置 ResizeObserver
    const stopQueryFormWatch = watch(
      () => queryFormRef.value,
      (refValue, oldValue) => {
        // 清理旧的 observer
        if (formResizeObserver) {
          formResizeObserver.disconnect();
          formResizeObserver = null;
        }

        // 如果 ref 没变，不重复设置
        if (refValue === oldValue) return;

        if (refValue instanceof Element) {
          formResizeObserver = new ResizeObserver(() => {
            // ResizeObserver 触发时使用较长的防抖时间
            debouncedCalculateHeight(200, false);
          });
          formResizeObserver.observe(refValue);
        }
      },
      { immediate: true }
    );

    stopWatchers = [
      stopShowSearchWatch,
      stopQueryFormWatch,
      () => window.removeEventListener("resize", handleResize),
    ];

    // 初始计算使用较长的延迟，等待 DOM 稳定
    debouncedCalculateHeight(200, true);
  }

  /**
   * 清理事件监听
   */
  function cleanupListeners(): void {
    if (heightCalculationTimer !== null) {
      clearTimeout(heightCalculationTimer);
      heightCalculationTimer = null;
    }

    if (skipCalculationTimer !== null) {
      clearTimeout(skipCalculationTimer);
      skipCalculationTimer = null;
    }

    if (formResizeObserver) {
      formResizeObserver.disconnect();
      formResizeObserver = null;
    }

    stopWatchers.forEach((stop) => stop());
    stopWatchers = [];
  }

  // 生命周期管理
  const instance = getCurrentInstance();
  if (instance) {
    onMounted(() => {
      setupListeners();
    });

    // 注意：onActivated 的计算由 PageTemplate 组件统一处理
    // 这里不再重复触发，避免多次计算

    onBeforeUnmount(() => {
      cleanupListeners();
    });
  }

  return {
    tableHeight,
    queryFormRef,
    showSearch,
    isHeightReady,
    calculateTableHeight: () => calculateTableHeight(true),
    debouncedCalculateHeight: (delay?: number) =>
      debouncedCalculateHeight(delay, false),
    preCalculateHeight,
    setActive,
  };
}
