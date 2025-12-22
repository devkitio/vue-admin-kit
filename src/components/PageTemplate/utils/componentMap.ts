/**
 * @file 组件映射
 * @description 所有表单组件类型的单一源头，统一维护可用的表单组件类型与实现
 * @module PageTemplate/utils/componentMap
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
 *
 * @description 根据组件类型字符串获取对应的 Vue 组件，未找到时返回 Input 组件作为默认值
 *
 * @param type - 组件类型字符串
 * @returns Vue 组件
 *
 * @example
 * ```typescript
 * const InputComponent = getComponent('input');
 * const SelectComponent = getComponent('select');
 *
 * // 动态渲染
 * <component :is="getComponent(item.type)" v-bind="props" />
 * ```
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
 *
 * @description 检查给定的类型字符串是否是有效的组件类型
 *
 * @param type - 待校验的类型字符串
 * @returns 是有效类型返回 true，同时类型收窄为 ComponentType
 *
 * @example
 * ```typescript
 * if (isValidComponentType(item.type)) {
 *   // item.type 类型为 ComponentType
 *   const component = componentMap[item.type];
 * }
 * ```
 */
export const isValidComponentType = (type: string): type is ComponentType => {
  return type in componentMap;
};

/**
 * 获取所有可用的组件类型
 *
 * @description 返回所有已注册的组件类型名称数组
 *
 * @returns 组件类型名称数组
 *
 * @example
 * ```typescript
 * const types = getAllComponentTypes();
 * // ['input', 'textarea', 'number', 'select', ...]
 *
 * // 用于配置校验
 * if (!types.includes(item.type)) {
 *   console.error(`无效的组件类型: ${item.type}`);
 * }
 * ```
 */
export const getAllComponentTypes = (): ComponentType[] => {
  return Object.keys(componentMap) as ComponentType[];
};
