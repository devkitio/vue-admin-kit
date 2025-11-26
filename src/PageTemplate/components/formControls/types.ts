/*
 * @Date: 2025-11-26
 * @Description: 表单控件组件的类型定义
 */

/**
 * InputGroup 组件子项配置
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
