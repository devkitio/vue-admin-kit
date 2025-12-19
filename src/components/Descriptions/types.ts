import type { Ref } from "vue";
import type { DictDataOption } from "@/types/dict";

/** 展示项类型 */
export type DescriptionItemType = "file" | "richText" | string;

/** 文件项类型 */
export interface FileItem {
  url: string;
  name?: string;
  originalName?: string;
}

/** 单项配置 */
export interface DescriptionItemConfig {
  label: string;
  value: string;
  span?: number;
  type?: DescriptionItemType;
  dictType?: string;
  options?: DictDataOption[];
  format?: (
    value: unknown,
    row: Record<string, unknown>
  ) => string | number | boolean | undefined | null;
  labelWidth?: string;
  align?: "left" | "center" | "right";
  labelAlign?: "left" | "center" | "right";
}

/** 分组配置 */
export interface DescriptionSectionConfig {
  title?: string;
  column?: number;
  style?: Record<string, unknown>;
  children: DescriptionItemConfig[];
  labelWidth?: string;
  width?: number;
  align?: "left" | "center" | "right";
  labelAlign?: "left" | "center" | "right";
}

/** 字典数据类型 */
export type DictDataRecord = Record<string, readonly DictDataOption[]>;
export type DictFlagRecord = Record<string, boolean>;
export type DictDataRef = Ref<DictDataRecord> | Readonly<Ref<DictDataRecord>>;
export type DictFlagRef = Ref<DictFlagRecord> | Readonly<Ref<DictFlagRecord>>;

/** 字典状态引用 */
export interface DictStateRefs {
  dictData: DictDataRef;
  loaded: DictFlagRef;
  loading: DictFlagRef;
}
