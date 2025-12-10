/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-06 08:53:07
 * @FilePath: /PageTemplate/src/PageTemplate/utils/componentMap.ts
 * @Description: 组件映射
 */
import Input from "../components/formControls/Input.vue";
import Textarea from "../components/formControls/Textarea.vue";
import Number from "../components/formControls/Number.vue";
import Select from "../components/formControls/Select.vue";
import Date from "../components/formControls/Date.vue";
import Time from "../components/formControls/Time.vue";
import Radio from "../components/formControls/Radio.vue";
import UploadCard from "../components/formControls/UploadCard.vue";
import Editor from "../components/formControls/WangeEitor.vue";
import Line from "../components/formControls/Line.vue";
import AddableInputGroup from "../components/formControls/AddableInputGroup.vue";
import InputGroup from "../components/formControls/InputGroup.vue";
import SelectChange from "../components/formControls/SelectChange.vue";

/**
 * 组件映射表
 *
 * @description 所有表单组件类型的单一源头，统一维护可用的表单组件类型与实现。
 *
 * 新增组件步骤：
 * 1. 在 components/formControls 目录下创建组件文件
 * 2. 在这里导入并添加到映射中
 * 3. FormType 等类型会自动推导，无需手动更新
 *
 * @example
 * ```ts
 * // 获取组件
 * const InputComponent = componentMap.input;
 *
 * // 动态渲染
 * <component :is="componentMap[item.type]" />
 * ```
 */
export const componentMap = {
  input: Input,
  textarea: Textarea,
  number: Number,
  select: Select,
  date: Date,
  time: Time,
  radio: Radio,
  upload: UploadCard,
  uploadCard: UploadCard,
  editor: Editor,
  line: Line,
  addableInputGroup: AddableInputGroup,
  inputGroup: InputGroup,
  selectChange: SelectChange,
} as const;

/**
 * 根据类型获取对应组件
 * @param type 组件类型字符串
 * @returns Vue 组件
 */
export const getComponent = (type: string) => {
  return componentMap[type as keyof typeof componentMap] || componentMap.input;
};

/**
 * 组件类型（字面量联合类型）
 * - 由 componentMap 自动推导，确保新增组件后类型自动更新
 */
export type ComponentType = keyof typeof componentMap;

/**
 * 校验组件类型是否有效
 * @param type 待校验的类型字符串
 */
export const isValidComponentType = (type: string): type is ComponentType => {
  return type in componentMap;
};

/**
 * 获取所有可用的组件类型
 */
export const getAllComponentTypes = (): ComponentType[] => {
  return Object.keys(componentMap) as ComponentType[];
};
