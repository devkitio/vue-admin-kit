/**
 * @file 表格高度管理 Hook
 * @description 支持单例模式和实例隔离模式，在 PageTemplate 和 Table 组件间共享表格高度状态
 * @module shared/hooks/useTableHeight
 *
 * 使用方式：
 * 1. 单例模式（默认）：不传 instanceKey，所有组件共享同一个高度状态
 * 2. 实例隔离模式：传入 instanceKey，每个 key 对应独立的高度状态
 *
 * @example
 * ```ts
 * // 单例模式（适用于一个页面一个表格的场景）
 * const { tableHeight } = useTableHeight();
 *
 * // 实例隔离模式（适用于同一页面多个表格、Tab 切换等场景）
 * const { tableHeight } = useTableHeight({ instanceKey: 'table1' });
 * const { tableHeight } = useTableHeight({ instanceKey: Symbol('unique') });
 * ```
 */
import { ref, watch, nextTick, onMounted, onActivated, onDeactivated, onBeforeUnmount, getCurrentInstance, type Ref } from 'vue'
import { usePageTemplateConfig } from '@/components/PageTemplate/config'

// ============================================================
// 类型定义
// ============================================================

/**
 * useTableHeight 配置选项
 */
export interface UseTableHeightOptions {
  /**
   * 其他高度偏移量（用于补偿额外的 UI 元素高度）
   * 可以是固定数值或返回数值的函数（支持响应式）
   */
  otherHeight?: number | (() => number)
  /**
   * 实例标识符
   * - 不传或传 undefined：使用默认单例模式
   * - 传入 string 或 Symbol：创建独立的实例状态
   *
   * 同一个 instanceKey 的组件会共享状态，不同 key 的组件互不干扰
   */
  instanceKey?: string | symbol
}

/**
 * 表格高度 Hook 返回类型
 */
export interface TableHeightState {
  /** 表格高度 */
  tableHeight: Ref<number>
  /** 搜索表单引用 */
  queryFormRef: Ref<any>
  /** 是否显示搜索 */
  showSearch: Ref<boolean>
  /** 高度是否已计算完成（用于避免初始渲染闪烁） */
  isHeightReady: Ref<boolean>
  /** 手动触发高度计算 */
  calculateTableHeight: () => Promise<void>
  /** 防抖计算高度 */
  debouncedCalculateHeight: (delay?: number) => void
  /** 预计算并设置表格高度（用于展开/收起前同步设置） */
  preCalculateHeight: (extraFormHeight: number) => void
}

/**
 * 实例状态结构
 */
interface InstanceState {
  tableHeight: Ref<number>
  queryFormRef: Ref<any>
  showSearch: Ref<boolean>
  isHeightReady: Ref<boolean>
  getOtherHeight: () => number
  refCount: number
  heightCalculationTimer: number | null
  formResizeObserver: ResizeObserver | null
  stopWatchers: (() => void)[]
  skipNextCalculation: boolean
  skipCalculationTimer: number | null
  originalHtmlOverflow: string
  isScrollbarLocked: boolean
  /** 上次计算的表单高度，用于判断是否需要重新计算 */
  lastFormHeight: number
  /** 是否是隔离实例（非默认单例） */
  isIsolated: boolean
}

// ============================================================
// 滚动条工具函数
// ============================================================

/**
 * 获取滚动条宽度
 */
function getScrollbarWidth(): number {
  return window.innerWidth - document.documentElement.clientWidth
}

/**
 * 锁定滚动条状态（计算期间临时锁定）
 */
function lockScrollbar(): () => void {
  const scrollbarWidth = getScrollbarWidth()
  const html = document.documentElement
  const originalOverflow = html.style.overflowY
  const originalPaddingRight = html.style.paddingRight

  if (scrollbarWidth > 0) {
    html.style.overflowY = 'scroll'
  }

  return () => {
    html.style.overflowY = originalOverflow
    html.style.paddingRight = originalPaddingRight
  }
}

// ============================================================
// 实例管理
// ============================================================

/** 默认单例的 key */
const DEFAULT_INSTANCE_KEY = Symbol('__default__')

/** 实例状态存储 */
const instanceMap = new Map<string | symbol, InstanceState>()

/**
 * 获取初始高度
 */
function getInitialHeight(getOtherHeight: () => number): number {
  try {
    const { dependencies } = usePageTemplateConfig()
    if (dependencies.calculateHeight) {
      return Math.max(dependencies.calculateHeight(0, getOtherHeight()), 200)
    }
  } catch {
    // 配置未就绪时使用默认值
  }
  return 500
}

/**
 * 创建新的实例状态
 */
function createInstanceState(getOtherHeight: () => number, isIsolated: boolean): InstanceState {
  return {
    tableHeight: ref<number>(getInitialHeight(getOtherHeight)),
    queryFormRef: ref<any>(null),
    showSearch: ref<boolean>(true),
    isHeightReady: ref<boolean>(false),
    getOtherHeight,
    refCount: 0,
    heightCalculationTimer: null,
    formResizeObserver: null,
    stopWatchers: [],
    skipNextCalculation: false,
    skipCalculationTimer: null,
    originalHtmlOverflow: '',
    isScrollbarLocked: false,
    lastFormHeight: -1,
    isIsolated
  }
}

/**
 * 获取或创建实例状态
 */
function getOrCreateInstance(key: string | symbol, getOtherHeight: () => number): InstanceState {
  let instance = instanceMap.get(key)
  const isIsolated = key !== DEFAULT_INSTANCE_KEY

  if (!instance) {
    instance = createInstanceState(getOtherHeight, isIsolated)
    instanceMap.set(key, instance)
  } else if (getOtherHeight !== instance.getOtherHeight) {
    // 更新 otherHeight 获取函数（仅当传入非默认值时）
    const defaultFn = () => 0
    if (getOtherHeight.toString() !== defaultFn.toString()) {
      instance.getOtherHeight = getOtherHeight
    }
  }

  return instance
}

// ============================================================
// 核心函数工厂
// ============================================================

/**
 * 创建计算表格高度函数
 */
function createCalculateTableHeight(state: InstanceState) {
  return async (force: boolean = false) => {
    const unlockScrollbar = lockScrollbar()
    await nextTick()

    const { dependencies } = usePageTemplateConfig()
    const userCalculateHeight = dependencies.calculateHeight

    const refValue = state.queryFormRef.value
    const formHeight = refValue?.offsetHeight ?? refValue?.$el?.offsetHeight ?? 0

    // 对于隔离实例，如果高度已计算过且表单高度没变，跳过计算（避免 v-show 切换时的闪烁）
    if (!force && state.isIsolated && state.isHeightReady.value && state.lastFormHeight === formHeight) {
      unlockScrollbar()
      return
    }

    if (userCalculateHeight) {
      const height = userCalculateHeight(formHeight, state.getOtherHeight())
      state.tableHeight.value = Math.max(height, 200)
      state.isHeightReady.value = true
      state.lastFormHeight = formHeight
    }

    await nextTick()
    unlockScrollbar()
  }
}

/**
 * 创建防抖计算高度函数
 */
function createDebouncedCalculateHeight(state: InstanceState, calculateTableHeight: (force?: boolean) => Promise<void>) {
  return (delay: number = 100, force: boolean = false) => {
    if (state.skipNextCalculation && !force) {
      return
    }

    if (state.heightCalculationTimer !== null) {
      clearTimeout(state.heightCalculationTimer)
    }

    state.heightCalculationTimer = window.setTimeout(() => {
      calculateTableHeight(force)
      state.heightCalculationTimer = null
    }, delay)
  }
}

/**
 * 创建预计算高度函数
 */
function createPreCalculateHeight(state: InstanceState) {
  return (extraFormHeight: number) => {
    const { dependencies } = usePageTemplateConfig()
    const userCalculateHeight = dependencies.calculateHeight

    if (!userCalculateHeight) return

    const refValue = state.queryFormRef.value
    const currentFormHeight = refValue?.offsetHeight ?? refValue?.$el?.offsetHeight ?? 0
    const newFormHeight = currentFormHeight + extraFormHeight

    const height = userCalculateHeight(newFormHeight, state.getOtherHeight())
    state.tableHeight.value = Math.max(height, 200)
    state.lastFormHeight = newFormHeight

    state.skipNextCalculation = true

    if (state.skipCalculationTimer !== null) {
      clearTimeout(state.skipCalculationTimer)
    }

    state.skipCalculationTimer = window.setTimeout(() => {
      state.skipNextCalculation = false
      state.skipCalculationTimer = null
    }, 300)
  }
}

/**
 * 锁定页面滚动条
 */
function lockPageScrollbar(state: InstanceState) {
  if (state.isScrollbarLocked) return

  const html = document.documentElement
  state.originalHtmlOverflow = html.style.overflowY
  html.style.overflowY = 'scroll'
  state.isScrollbarLocked = true
}

/**
 * 解锁页面滚动条
 */
function unlockPageScrollbar(state: InstanceState) {
  if (!state.isScrollbarLocked) return

  const html = document.documentElement
  html.style.overflowY = state.originalHtmlOverflow
  state.isScrollbarLocked = false
}

/**
 * 初始化事件监听
 */
function setupListeners(state: InstanceState, debouncedCalculateHeight: (delay?: number, force?: boolean) => void) {
  // 只有非隔离实例才锁定滚动条
  if (!state.isIsolated) {
    lockPageScrollbar(state)
  }

  const handleResize = () => debouncedCalculateHeight(150, true)
  window.addEventListener('resize', handleResize)

  const stopShowSearchWatch = watch(state.showSearch, () => {
    debouncedCalculateHeight(100, true)
  })

  const stopQueryFormWatch = watch(
    () => state.queryFormRef.value,
    (refValue) => {
      if (state.formResizeObserver) {
        state.formResizeObserver.disconnect()
        state.formResizeObserver = null
      }

      const formElement = refValue?.$el ?? refValue

      if (formElement instanceof Element) {
        state.formResizeObserver = new ResizeObserver(() => {
          // 对于隔离实例，ResizeObserver 触发时不强制计算
          // 这样 v-show 切换时不会重新计算（因为高度没变）
          debouncedCalculateHeight(100, false)
        })
        state.formResizeObserver.observe(formElement)
      }
    },
    { immediate: true }
  )

  state.stopWatchers = [stopShowSearchWatch, stopQueryFormWatch, () => window.removeEventListener('resize', handleResize)]

  // 初始计算（强制）
  debouncedCalculateHeight(100, true)
}

/**
 * 清理事件监听
 */
function cleanupListeners(state: InstanceState) {
  if (!state.isIsolated) {
    unlockPageScrollbar(state)
  }

  if (state.heightCalculationTimer !== null) {
    clearTimeout(state.heightCalculationTimer)
    state.heightCalculationTimer = null
  }

  if (state.skipCalculationTimer !== null) {
    clearTimeout(state.skipCalculationTimer)
    state.skipCalculationTimer = null
  }

  if (state.formResizeObserver) {
    state.formResizeObserver.disconnect()
    state.formResizeObserver = null
  }

  state.stopWatchers.forEach((stop) => stop())
  state.stopWatchers = []
}

// ============================================================
// 导出 Hook
// ============================================================

/**
 * 表格高度管理 Hook
 *
 * @description 支持单例模式和实例隔离模式
 *
 * 单例模式（默认）：
 * - 所有不传 instanceKey 的组件共享同一个高度状态
 * - 适用于一个页面一个表格的标准 CRUD 场景
 *
 * 实例隔离模式：
 * - 传入 instanceKey 创建独立的高度状态
 * - 同一个 key 的组件共享状态，不同 key 互不干扰
 * - 适用于同一页面多个表格、Tab 切换、v-show 切换等场景
 * - 自动优化：v-show 切换时不会重复计算高度（避免闪烁）
 *
 * @example
 * ```ts
 * // 单例模式
 * const { tableHeight } = useTableHeight();
 *
 * // 实例隔离模式
 * const { tableHeight } = useTableHeight({ instanceKey: 'myTable' });
 *
 * // 带 otherHeight 的实例隔离
 * const { tableHeight } = useTableHeight({
 *   instanceKey: 'myTable',
 *   otherHeight: () => props.extraHeight
 * });
 * ```
 *
 * @param options - 配置选项或 otherHeight 值（兼容旧 API）
 */
export function useTableHeight(options?: number | (() => number) | UseTableHeightOptions): TableHeightState {
  // 兼容旧 API：支持直接传入 otherHeight
  let instanceKey: string | symbol = DEFAULT_INSTANCE_KEY
  let otherHeight: number | (() => number) = 0

  if (typeof options === 'number' || typeof options === 'function') {
    // 旧 API：useTableHeight(otherHeight)
    otherHeight = options
  } else if (options) {
    // 新 API：useTableHeight({ instanceKey, otherHeight })
    instanceKey = options.instanceKey ?? DEFAULT_INSTANCE_KEY
    otherHeight = options.otherHeight ?? 0
  }

  const getOtherHeight = typeof otherHeight === 'function' ? otherHeight : () => otherHeight

  // 获取或创建实例状态
  const state = getOrCreateInstance(instanceKey, getOtherHeight)

  // 创建操作函数
  const calculateTableHeight = createCalculateTableHeight(state)
  const debouncedCalculateHeight = createDebouncedCalculateHeight(state, calculateTableHeight)
  const preCalculateHeight = createPreCalculateHeight(state)

  const instance = getCurrentInstance()

  if (instance) {
    onMounted(() => {
      state.refCount++
      if (state.refCount === 1) {
        setupListeners(state, debouncedCalculateHeight)
      } else {
        debouncedCalculateHeight(100, false)
      }
    })

    onActivated(() => {
      // keep-alive 激活时，强制重新计算
      debouncedCalculateHeight(100, true)
    })

    onDeactivated(() => {
      // keep-alive 停用时可以暂停监听（可选优化）
    })

    onBeforeUnmount(() => {
      state.refCount--
      if (state.refCount === 0) {
        cleanupListeners(state)
        // 清理实例（非默认实例）
        if (instanceKey !== DEFAULT_INSTANCE_KEY) {
          instanceMap.delete(instanceKey)
        }
      }
    })
  }

  return {
    tableHeight: state.tableHeight,
    queryFormRef: state.queryFormRef,
    showSearch: state.showSearch,
    isHeightReady: state.isHeightReady,
    calculateTableHeight: () => calculateTableHeight(true),
    debouncedCalculateHeight: (delay?: number) => debouncedCalculateHeight(delay, false),
    preCalculateHeight
  }
}

/**
 * 重置表格高度状态（用于测试）
 * @param instanceKey - 要重置的实例 key，不传则重置默认单例
 */
export function resetTableHeightState(instanceKey?: string | symbol): void {
  const key = instanceKey ?? DEFAULT_INSTANCE_KEY
  const state = instanceMap.get(key)

  if (state) {
    cleanupListeners(state)
    state.tableHeight.value = 500
    state.queryFormRef.value = null
    state.showSearch.value = true
    state.isHeightReady.value = false
    state.refCount = 0
    state.lastFormHeight = -1

    if (key !== DEFAULT_INSTANCE_KEY) {
      instanceMap.delete(key)
    }
  }
}

/**
 * 清理所有实例状态（用于测试）
 */
export function resetAllTableHeightStates(): void {
  instanceMap.forEach((state, key) => {
    cleanupListeners(state)
    if (key !== DEFAULT_INSTANCE_KEY) {
      instanceMap.delete(key)
    }
  })

  // 重置默认实例
  const defaultState = instanceMap.get(DEFAULT_INSTANCE_KEY)
  if (defaultState) {
    defaultState.tableHeight.value = 500
    defaultState.queryFormRef.value = null
    defaultState.showSearch.value = true
    defaultState.isHeightReady.value = false
    defaultState.refCount = 0
    defaultState.lastFormHeight = -1
  }
}
