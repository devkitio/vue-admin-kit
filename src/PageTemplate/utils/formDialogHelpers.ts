/*
 * @Date: 2025-10-20 13:46:04
 * @LastEditTime: 2025-10-31 17:22:17
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/utils/formDialogHelpers.ts
 * @Description: FormDialog 通用工具方法
 */
import type { ComputedRef, Ref, Slots } from 'vue';
import type { FormDialogConfigItem } from '../types/index';
import { normalizePath, resolvePlaceholder } from './dynamicField';

/**
 * 表单数据 Ref 类型
 * - 使用泛型 Record 以兼容不同表单结构
 */
type FormDataRef = Ref<Record<string, any>>;

/**
 * 统一格式化宽度为像素或原样字符串
 * @param width 数值或字符串宽度
 */
export function formatWidth(width: string | number): string {
  return typeof width === 'number' ? `${width}px` : width;
}

/**
 * 生成组件绑定的 props 与事件
 * @param options.formData 表单数据 Ref
 * @param options.isEdit 是否编辑态
 */
export function createComponentBindings(options: { formData: FormDataRef; isEdit: Ref<boolean> }) {
  const getFormFieldValue = (item: FormDialogConfigItem) => {
    if (!item.prop) return undefined;

    const path = normalizePath(item.prop);
    const keys = path.split('.').filter(Boolean);
    return keys.reduce((prev, key) => prev?.[key], options.formData.value);
  };

  const getComponentProps = (item: FormDialogConfigItem) => ({
    modelValue: getFormFieldValue(item),
    placeholder: resolvePlaceholder(item),
    disabled: item.disabled || (options.isEdit.value && item.editDisabled),
    options: 'options' in item && item.options ? item.options : [],
    item,
    isEdit: options.isEdit.value
  });

  const getComponentEvents = (item: FormDialogConfigItem) => ({
    'update:modelValue': (val: any) => {
      if (!item.prop) return;
      const target = options.formData.value;
      if (!target) return;

      const path = normalizePath(item.prop);
      const keys = path.split('.').filter(Boolean);
      let cur: any = target;
      for (let i = 0; i < keys.length - 1; i++) {
        const k = keys[i];
        // 若中间路径不存在或不是对象，则创建对象
        if (cur[k] == null || typeof cur[k] !== 'object') {
          cur[k] = {};
        }
        cur = cur[k];
      }
      cur[keys[keys.length - 1]] = val;
    }
  });

  return { getFormFieldValue, getComponentProps, getComponentEvents };
}

/**
 * 创建插槽内容检测器（判断是否需要渲染自动表单）
 * @param slots 组件插槽
 * @param resolvedFormConfig 已解析的表单配置
 */
export function createSlotContentChecker(slots: Slots, resolvedFormConfig: ComputedRef<FormDialogConfigItem[]>) {
  return () => {
    try {
      if (!slots.form) return true;

      const slotContent = slots.form({ formData: {}, formRules: {}, isEdit: false });
      const hasRealContent = slotContent?.some((node) => {
        if (node.type && node.type.toString() === 'Symbol(v-fgt)') {
          return Array.isArray(node.children) && node.children.length > 0;
        }
        return !!(node.type && typeof node.type === 'object');
      });

      return !hasRealContent;
    } catch (error) {
      console.error('检测插槽失败:', error);
      return resolvedFormConfig.value.length > 0;
    }
  };
}
