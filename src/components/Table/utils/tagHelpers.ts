/**
 * @file 标签渲染工具函数
 * @description 提供标签数据解析和属性解析功能
 * @module components/Table/utils/tagHelpers
 */

import type { TagProps } from "element-plus";
import type { TagItem, TagConfig } from "@/types/component";

/**
 * 标签属性默认值
 */
const TAG_DEFAULTS: Partial<TagProps> = {
  type: "info",
  size: "small",
  effect: "light",
};

/**
 * 规范化标签数据
 * @description 将各种格式的标签数据统一转换为 TagItem 数组
 * @param data - 原始标签数据，支持字符串、字符串数组、对象数组
 * @param labelKey - 标签文本字段名，默认 'label'
 * @param typeKey - 标签类型字段名，默认 'type'
 * @returns TagItem 数组
 *
 * @example
 * // 字符串数组
 * normalizeTagsData(['标签1', '标签2'])
 * // => [{ label: '标签1' }, { label: '标签2' }]
 *
 * @example
 * // 对象数组
 * normalizeTagsData([{ label: '标签1', type: 'danger' }])
 * // => [{ label: '标签1', type: 'danger' }]
 *
 * @example
 * // 单字符串
 * normalizeTagsData('标签1')
 * // => [{ label: '标签1' }]
 */
export function normalizeTagsData(
  data: unknown,
  labelKey: string = "label",
  typeKey: string = "type"
): TagItem[] {
  // 空值处理
  if (data === null || data === undefined) {
    return [];
  }

  // 单字符串处理
  if (typeof data === "string") {
    const trimmed = data.trim();
    return trimmed ? [{ label: trimmed }] : [];
  }

  // 非数组处理
  if (!Array.isArray(data)) {
    return [];
  }

  // 空数组处理
  if (data.length === 0) {
    return [];
  }

  // 数组处理
  const result: TagItem[] = [];

  for (const item of data) {
    // 字符串元素
    if (typeof item === "string") {
      const trimmed = item.trim();
      if (trimmed) {
        result.push({ label: trimmed });
      }
      continue;
    }

    // 对象元素
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const label = item[labelKey];
      // 必须有有效的 label
      if (typeof label === "string" && label.trim()) {
        // 复制其他 TagProps 属性
        const { [labelKey]: _, ...rest } = item;

        // 构建 tagItem，如果 typeKey 不是 'type'，需要映射
        const tagItem: TagItem = {
          label: label.trim(),
          ...rest,
          ...(typeKey !== "type" && item[typeKey]
            ? { type: item[typeKey] }
            : {}),
        };

        result.push(tagItem);
      }
    }
    // 其他类型静默忽略
  }

  return result;
}

/**
 * 解析标签属性
 * @description 根据配置解析单个标签的最终属性
 * @param tag - 标签数据，可以是字符串或 TagItem 对象
 * @param config - 标签配置
 * @returns 合并后的 TagProps
 *
 * 属性优先级（从低到高）：
 * 1. 内置默认值：{ type: 'info', size: 'small', effect: 'light' }
 * 2. TagConfig 中的默认属性（type、size、effect 等）
 * 3. propsMap 映射（按标签文本匹配完整属性）
 * 4. typeMap 映射（按标签文本匹配类型）
 * 5. TagItem 自带的属性
 */
export function resolveTagProps(
  tag: string | TagItem,
  config: TagConfig
): Partial<TagProps> {
  const label = typeof tag === "string" ? tag : tag.label;
  const tagItemProps = typeof tag === "object" ? tag : {};

  // 从 config 提取 Tag 属性（排除自定义字段）
  const {
    field,
    labelKey,
    typeKey,
    typeMap,
    propsMap,
    max,
    ...configTagProps
  } = config;

  // propsMap 映射（使用 hasOwnProperty 避免原型链污染）
  const mappedProps =
    propsMap && Object.prototype.hasOwnProperty.call(propsMap, label)
      ? propsMap[label]
      : {};

  // typeMap 映射（使用 hasOwnProperty 避免原型链污染）
  const mappedType =
    typeMap && Object.prototype.hasOwnProperty.call(typeMap, label)
      ? { type: typeMap[label] }
      : {};

  // 合并属性（按优先级从低到高）
  return {
    ...TAG_DEFAULTS,
    ...configTagProps,
    ...mappedProps,
    ...mappedType,
    ...tagItemProps,
  };
}
