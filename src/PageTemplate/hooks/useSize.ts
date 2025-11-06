/*
 * @Date: 2025-11-03 13:09:36
 * @LastEditTime: 2025-11-03 13:12:10
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/utils/useSize.ts
 * @Description: 响应式尺寸钩子
 */
import { computed } from "vue";
import { useScreenSizeStore } from "@/shared/hooks/useScreenSizeConfig";

export function useSize() {
  const screenSizeStore = useScreenSizeStore();
  const formItemSize = computed(() => {
    return screenSizeStore.formItemSize.value;
  });
  return { formItemSize };
}
