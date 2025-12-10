/*
 * @Date: 2025-10-20 13:46:04
 * @LastEditTime: 2025-12-09 17:12:50
 * @FilePath: /PageTemplate/src/PageTemplate/utils/formDialogHelpers.ts
 * @Description: FormDialog 通用工具方法
 */
import type { ComputedRef, Ref, Slots } from "vue";
import type { FormDialogConfigItem } from "../types/index";

/**
 * 表单数据 Ref 类型
 * @description 使用泛型 Record 以兼容不同表单结构
 */
type FormDataRef = Ref<Record<string, any>>;

/**
 * 统一格式化宽度为像素或原样字符串
 *
 * @param width - 数值或字符串宽度
 * @returns 格式化后的宽度字符串
 *
 * @example
 * ```ts
 * formatWidth(100); // '100px'
 * formatWidth('50%'); // '50%'
 * ```
 */
export function formatWidth(width: string | number): string {
  return typeof width === "number" ? `${width}px` : width;
}

/**
 * 根据表单项类型生成默认占位文案
 *
 * @param item - 表单配置项
 * @returns 占位符文案
 *
 * @example
 * ```ts
 * getPlaceholder({ type: 'input', label: '用户名' }); // '请输入用户名'
 * getPlaceholder({ type: 'select', label: '状态' }); // '请选择状态'
 * ```
 */
export function getPlaceholder(item: FormDialogConfigItem): string {
  switch (item.type) {
    case "input":
      return `请输入${item.label}`;
    case "select":
      return `请选择${item.label}`;
    case "date":
      return `请选择${item.label}`;
    case "upload":
      return `请上传${item.label}`;
    default:
      return `请输入${item.label}`;
  }
}

/**
 * 生成组件绑定的 props 与事件
 *
 * @description 创建用于动态表单组件的 props 和事件绑定，
 * 支持嵌套路径（如 'a.b.c' 或 'a[0].b'）的数据读写
 *
 * @param options - 配置选项
 * @param options.formData - 表单数据 Ref
 * @param options.isEdit - 是否编辑态
 * @returns 返回 getFormFieldValue、getComponentProps、getComponentEvents 方法
 *
 * @example
 * ```ts
 * const { getComponentProps, getComponentEvents } = createComponentBindings({
 *   formData,
 *   isEdit
 * });
 *
 * // 在模板中使用
 * <component
 *   v-bind="getComponentProps(item)"
 *   v-on="getComponentEvents(item)"
 * />
 * ```
 */
export function createComponentBindings(options: {
  formData: FormDataRef;
  isEdit: Ref<boolean>;
}) {
  // 兼容 a 或 a.b（点号路径）与 a[0].b（括号转点）
  const normalizePath = (path: string) => path.replace(/\[(\w+)\]/g, ".$1");

  const getFormFieldValue = (item: FormDialogConfigItem) => {
    if (!item.prop) return undefined;

    const path = normalizePath(item.prop);
    const keys = path.split(".").filter(Boolean);
    return keys.reduce((prev, key) => prev?.[key], options.formData.value);
  };

  const getComponentProps = (item: FormDialogConfigItem) => ({
    modelValue: getFormFieldValue(item),
    placeholder: item.placeholder || getPlaceholder(item),
    disabled: item.disabled || (options.isEdit.value && item.editDisabled),
    options: "options" in item && item.options ? item.options : [],
    item,
    isEdit: options.isEdit.value,
  });

  const getComponentEvents = (item: FormDialogConfigItem) => ({
    "update:modelValue": (val: any) => {
      if (!item.prop) return;
      const target = options.formData.value;
      if (!target) return;

      const path = normalizePath(item.prop);
      const keys = path.split(".").filter(Boolean);
      let cur: any = target;
      for (let i = 0; i < keys.length - 1; i++) {
        const k = keys[i];
        // 若中间路径不存在或不是对象，则创建对象
        if (cur[k] == null || typeof cur[k] !== "object") {
          cur[k] = {};
        }
        cur = cur[k];
      }
      cur[keys[keys.length - 1]] = val;
    },
  });

  return { getFormFieldValue, getComponentProps, getComponentEvents };
}

/**
 * 创建插槽内容检测器
 *
 * @description 判断是否需要渲染自动表单。
 * 如果用户提供了 form 插槽且有实际内容，则不渲染自动表单
 *
 * @param slots - 组件插槽对象
 * @param resolvedFormConfig - 已解析的表单配置
 * @returns 返回检测函数，返回 true 表示需要渲染自动表单
 *
 * @example
 * ```ts
 * const shouldRenderAutoForm = createSlotContentChecker(slots, resolvedFormConfig);
 *
 * // 在模板中
 * <template v-if="shouldRenderAutoForm()">
 *   <!-- 自动表单 -->
 * </template>
 * ```
 */
export function createSlotContentChecker(
  slots: Slots,
  resolvedFormConfig: ComputedRef<FormDialogConfigItem[]>
) {
  return () => {
    try {
      if (!slots.form) return true;

      const slotContent = slots.form({
        formData: {},
        formRules: {},
        isEdit: false,
      });
      const hasRealContent = slotContent?.some((node) => {
        if (node.type && node.type.toString() === "Symbol(v-fgt)") {
          return Array.isArray(node.children) && node.children.length > 0;
        }
        return !!(node.type && typeof node.type === "object");
      });

      return !hasRealContent;
    } catch (error) {
      console.error("检测插槽失败:", error);
      return resolvedFormConfig.value.length > 0;
    }
  };
}
