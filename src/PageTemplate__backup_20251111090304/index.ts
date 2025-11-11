// PageTemplate 主入口文件
export { default as PageTemplate } from './index.vue';
export { default as SearchForm } from './SearchForm.vue';
export { default as FormDialog } from './FormDialog.vue';
export { default as DetailDialog } from './DetailDialog.vue';
export { default as DictHelper } from './DictHelper.vue';

// 类型导出
export type { SearchConfigItem, FormConfigItem, ColumnConfigItem } from './types/index';

// 全局初始化
/**
 * PageTemplate 全局初始化（可选）
 * @param options.dict 字典相关配置（是否预加载、缓存时间）
 */
export async function setupPageTemplate(options?: {
  /** 字典配置 */
  dict?: {
    /** 是否预加载常用字典 */
    preload?: boolean;
    /** 字典缓存时长（毫秒） */
    cacheTime?: number;
  };
}) {
  // const { dict: dictOptions = { preload: true, cacheTime: 24 * 60 * 60 * 1000 } } = options || {};
  // if (dictOptions.preload !== false) {
  //   const { preloadDictionaries } = await import('@/utils/dict');
  //   // 预加载常用字典
  //   preloadDictionaries(['common_status', 'yes_no', 'gender', 'data_scope']);
  // }
}
