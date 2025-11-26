import { computed, inject, unref } from 'vue';

type FormItemSize = 'small' | 'default' | 'large' | '';

export function useInjectedFormItemSize(defaultSize: FormItemSize = '') {
  const injected = inject<FormItemSize | undefined>('formItemSize', undefined);
  return computed<FormItemSize>(() => {
    const size = unref(injected);
    if (size === 'small' || size === 'default' || size === 'large' || size === '') {
      return size;
    }
    return defaultSize;
  });
}
