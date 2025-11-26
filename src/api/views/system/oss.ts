import { usePageTemplateConfig } from '@/PageTemplate/config';
import { defaultOssApi, type OssApi } from '@/shared/types/api';

function resolveOssApi(): OssApi {
  const { dependencies } = usePageTemplateConfig();
  return dependencies.oss ?? defaultOssApi;
}

export function uploadOss(payload: File | FormData) {
  return resolveOssApi().uploadOss(payload);
}

export function delOss(ossId: string | number) {
  return resolveOssApi().delOss(ossId);
}
