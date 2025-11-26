/*
 * @Date: 2025-11-03 13:09:36
 * @LastEditTime: 2025-11-03 13:12:10
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/utils/useSize.ts
 * @Description: 响应式尺寸钩子
 */
import { computed } from 'vue';
import { useAppStore } from '@/store/modules/app';

export function useSize() {
  const appStore = useAppStore();
  const formItemSize = computed(() => {
    const size = appStore.size?.value || 'default';
    if (size === 'large' || size === 'small' || size === 'default') {
      return size;
    }
    return 'default';
  });
  return { formItemSize };
}
