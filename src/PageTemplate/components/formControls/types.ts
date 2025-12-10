/*
 * @Date: 2025-11-26 10:00:00
 * @LastEditTime: 2025-12-09 10:00:00
 * @FilePath: /PageTemplate/src/PageTemplate/components/formControls/types.ts
 * @Description: 表单控件组件的类型定义
 */

/**
 * 表单控件类型定义模块
 *
 * @description 定义表单控件组件所需的类型，包括：
 * - InputGroup 组件相关类型
 * - 其他表单控件的通用类型
 *
 * @module PageTemplate/components/formControls/types
 */

/**
 * InputGroup 组件子项配置
 * @description 定义 InputGroup 中每个输入项的配置
 */
export interface InputGroupChildConfig {
  prop: string;
  type: string;
  label: string;
  [key: string]: any;
}

/**
 * InputGroup 组件 Props
 */
export interface InputGroupProps {
  modelValue?: any[];
  item: {
    children: InputGroupChildConfig[];
  };
  labelWidth?: string;
  labelPosition?: "left" | "right" | "top";
}

/**
 * InputGroup 组件 Emits
 */
export interface InputGroupEmits {
  "update:modelValue": [value: any[]];
}
