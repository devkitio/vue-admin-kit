import { usePageTemplateConfig } from "@/PageTemplate/config";
import { defaultOssApi, type OssApi } from "@/shared/types/api";

function resolveOssApi(): OssApi {
  const { dependencies } = usePageTemplateConfig();
  return dependencies.oss ?? defaultOssApi;
}

export function uploadOSS(payload: File | FormData) {
  return resolveOssApi().uploadOSS(payload);
}

export function deleteOSS(ossId: string | number) {
  return resolveOssApi().deleteOSS(ossId);
}
