import type { DescriptionItemConfig, DescriptionSectionConfig } from "./types";
import type { DictDataOption } from "@/types/dict";

/**
 * 定义 Descriptions 配置
 * @description 提供类型安全的配置定义
 * @param config - 配置数组
 * @returns 原样返回配置
 * @example
 * ```ts
 * const config = defineDescriptionsConfig([
 *   {
 *     title: '基本信息',
 *     column: 3,
 *     children: [
 *       { label: '名称', value: 'name' },
 *       { label: '状态', value: 'status', dictType: 'sys_status' },
 *     ]
 *   }
 * ]);
 * ```
 */
export function defineDescriptionsConfig(
  config: DescriptionSectionConfig[]
): DescriptionSectionConfig[] {
  return config;
}

/** 执行自定义格式化 */
export function applyCustomFormat(
  item: DescriptionItemConfig,
  value: unknown,
  rowData: Record<string, unknown>
): string | number | boolean {
  if (!item.format) {
    return "";
  }

  const result = item.format(value, rowData);
  if (result === null || result === undefined) {
    return "";
  }

  return result as string | number | boolean;
}

/** 根据配置格式化值 */
export function formatFieldValue(
  item: DescriptionItemConfig,
  value: unknown,
  mergedDictData: Record<string, readonly DictDataOption[]>,
  isLoadingDict: (dictType: string) => boolean,
  resolveDictKey: (item: DescriptionItemConfig) => string | undefined
) {
  if (!value && value !== 0) {
    return "";
  }

  const dictKey = resolveDictKey(item);
  if (dictKey) {
    const dictEntries = mergedDictData[dictKey] || [];

    if (dictEntries.length > 0) {
      const matched = dictEntries.find(
        (option) => option.value == value || option.dictValue == value
      );
      if (matched) {
        return matched.label ?? matched.dictLabel ?? value;
      }
    }

    if (isLoadingDict(dictKey)) {
      return "--";
    }
  }

  return value ?? "";
}

/** 富文本内容处理 */
export function resolveRichText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/** 普通文本处理 */
export function resolvePlainValue(value: unknown): string | number | boolean {
  if (value === null || value === undefined) {
    return "";
  }

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return value;
  }

  return String(value);
}
