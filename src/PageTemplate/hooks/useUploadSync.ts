/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-10-30 10:05:00
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/hooks/useUploadSync.ts
 * @Description: 上传组件与表单数据同步 Hook
 */

import { computed, nextTick, ref } from "vue";
import type { Ref } from "vue";
import type { FormDialogConfigItem, UploadComponent } from "../types/index";

/** 上传文件项类型（按需携带 ossId/uid/url/name 等标识字段）*/
type UploadFileItem = Record<string, any>;

/**
 * 上传同步 Hook 的入参
 * - uploadRef：上传组件的 ref（可为单个实例或实例数组）
 * - getFormData：获取当前表单数据
 * - getDialogVisible：获取对话框可见状态
 * - isEdit：当前是否编辑态
 * - getResolvedFormConfig：获取解析后的表单配置（用于推断上传相关字段）
 */
interface UseUploadSyncOptions {
  uploadRef: Ref<any>;
  getFormData: () => Record<string, any> | undefined;
  getDialogVisible: () => boolean;
  isEdit: () => boolean;
  getResolvedFormConfig: () => FormDialogConfigItem[] | undefined;
}

/**
 * 创建上传与表单数据同步逻辑
 * @param options 入参配置（见 UseUploadSyncOptions）
 * @returns 同步方法集合与状态标记
 */
export function useUploadSync(options: UseUploadSyncOptions) {
  const {
    uploadRef,
    getFormData: _getFormData,
    getDialogVisible,
    isEdit,
    getResolvedFormConfig,
  } = options;

  const isSettingFileList = ref(false);
  const pendingFileList = ref<UploadFileItem[]>([]);
  const hasSyncedUpload = ref(false);

  /**
   * 可能涉及上传文件列表的字段集合
   * - 用于从表单数据中提取 fileList
   */
  const uploadRelatedKeys = computed(() => {
    const keys = new Set<string>(["fileList"]);
    const formConfig = getResolvedFormConfig() || [];

    formConfig.forEach((item) => {
      if (item.type !== "upload") return;
      const uploadItem = item as UploadComponent;

      if (item.prop) keys.add(item.prop);

      uploadItem.uploadConfigList?.forEach((config) => {
        if (config?.prop) keys.add(config.prop);
        if (config?.bizType) keys.add(config.bizType);
      });
    });

    return keys;
  });

  /**
   * 是否存在可用的上传组件实例
   * - 基于 uploadRef 实际值判断
   */
  const hasUploadComponent = computed(() => uploadRelatedKeys.value.size > 0);

  /**
   * 收集表单数据中可能作为文件列表的字段 Key 集合
   * - 优先包含解析到的上传字段，其次通过命名与值特征匹配
   * @param data 当前表单数据
   * @returns Set<string>
   */
  const collectFileListKeys = (data?: Record<string, any>) => {
    const keys = new Set(uploadRelatedKeys.value);
    if (!data || typeof data !== "object") return keys;

    Object.keys(data).forEach((key) => {
      if (keys.has(key)) return;
      const value = data[key];

      if (key.toLowerCase().includes("filelist")) {
        keys.add(key);
        return;
      }

      if (
        Array.isArray(value) &&
        value.some((file) => file?.ossId || file?.uid)
      ) {
        keys.add(key);
      }
    });

    return keys;
  };

  /**
   * 合并表单数据中的各处文件列表，去重后返回
   * - 标识优先级：ossId > uid > url > name
   * @param data 表单数据
   * @param keys 需要扫描的 key 集合
   * @returns UploadFileItem[]
   */
  const mergeFileList = (
    data: Record<string, any> | undefined,
    keys: Set<string>
  ) => {
    if (!data || typeof data !== "object") return [] as UploadFileItem[];

    const result: UploadFileItem[] = [];
    const seen = new Set<string>();

    const resolveIdentity = (file: UploadFileItem) => {
      if (!file || typeof file !== "object") return "";
      const id = file.ossId ?? file.uid ?? file.url ?? file.name;
      return id
        ? String(id)
        : JSON.stringify({
            name: file?.name,
            url: file?.url,
            size: file?.size,
          });
    };

    const pushUnique = (file: UploadFileItem) => {
      if (!file) return;
      const identity = resolveIdentity(file);
      if (seen.has(identity)) return;
      seen.add(identity);
      result.push(file);
    };

    if (Array.isArray(data.fileList)) {
      data.fileList.forEach(pushUnique);
    }

    keys.forEach((key) => {
      if (key === "fileList") return;
      if (Array.isArray(data[key])) {
        data[key].forEach(pushUnique);
      }
    });

    return result;
  };

  /**
   * 判断文件列表是否发生变化
   * - 忽略顺序，按文件标识集合比较
   * @param nextList 新文件列表
   * @param prevList 旧文件列表
   * @returns boolean
   */
  const isFileListChanged = (
    nextList: UploadFileItem[],
    prevList: UploadFileItem[]
  ) => {
    if (nextList.length !== prevList.length) return true;
    return nextList.some((file, index) => {
      const prevFile = prevList[index];
      const nextId = file?.ossId ?? file?.uid;
      const prevId = prevFile?.ossId ?? prevFile?.uid;
      return !prevFile || nextId !== prevId;
    });
  };

  /**
   * 获取上传组件实例列表
   * @returns any[] 上传组件实例数组
   */
  const getUploadInstances = () => {
    const refValue = uploadRef.value;
    if (!refValue) return [] as any[];
    return Array.isArray(refValue) ? refValue.filter(Boolean) : [refValue];
  };

  /**
   * 调度对上传组件的文件列表同步
   * @param fileList 目标文件列表
   * @returns 是否已成功调度同步
   */
  const scheduleSyncUploadFileList = (fileList: UploadFileItem[] = []) => {
    if (!hasUploadComponent.value) return false;

    const normalizedFileList = Array.isArray(fileList) ? fileList : [];

    const trySync = () => {
      const instances = getUploadInstances();
      if (instances.length === 0) return false;

      isSettingFileList.value = true;

      instances.forEach((uploadComponent) => {
        if (
          uploadComponent &&
          typeof uploadComponent.setFileList === "function"
        ) {
          uploadComponent.setFileList([...normalizedFileList]);
        }
      });

      hasSyncedUpload.value = true;

      setTimeout(() => {
        isSettingFileList.value = false;
      }, 100);

      return true;
    };

    const MAX_RETRY = 5;
    let retryCount = 0;

    const attempt = () => {
      if (trySync()) return;
      retryCount += 1;
      if (retryCount >= MAX_RETRY) {
        pendingFileList.value = [...normalizedFileList];
        return;
      }
      requestAnimationFrame(attempt);
    };

    nextTick(() => requestAnimationFrame(attempt));

    return true;
  };

  /**
   * 表单数据变化时尝试同步上传文件列表
   * @param newData 新表单数据
   * @param oldData 旧表单数据
   */
  const handleFormDataChange = (
    newData: Record<string, any> | undefined,
    oldData: Record<string, any> | undefined
  ) => {
    if (isSettingFileList.value) return;
    if (!hasUploadComponent.value) return;

    const candidateKeys = collectFileListKeys(newData);
    if (oldData) {
      collectFileListKeys(oldData).forEach((key) => candidateKeys.add(key));
    }

    if (candidateKeys.size === 0 && !Array.isArray(newData?.fileList)) return;

    const newFileList = mergeFileList(newData, candidateKeys);
    const oldFileList = mergeFileList(oldData, candidateKeys);

    const normalizedNewFileList = Array.isArray(newFileList) ? newFileList : [];
    const normalizedOldFileList = Array.isArray(oldFileList) ? oldFileList : [];

    const hasChanged = isFileListChanged(
      normalizedNewFileList,
      normalizedOldFileList
    );
    if (!hasChanged && hasSyncedUpload.value) return;

    if (!getDialogVisible()) {
      pendingFileList.value = [...normalizedNewFileList];
      return;
    }

    const scheduled = scheduleSyncUploadFileList(normalizedNewFileList);
    if (!scheduled) {
      pendingFileList.value = [...normalizedNewFileList];
    } else {
      pendingFileList.value = [];
    }
  };

  /**
   * 弹窗显隐变化时同步上传文件列表
   * @param visible 弹窗是否可见
   */
  const handleDialogVisibleChange = (visible: boolean) => {
    if (visible) {
      hasSyncedUpload.value = false;
      nextTick(() => {
        if (!hasUploadComponent.value) return;

        if (!isEdit()) {
          pendingFileList.value = [];
          scheduleSyncUploadFileList([]);
          return;
        }

        if (pendingFileList.value.length > 0) {
          const synced = scheduleSyncUploadFileList(pendingFileList.value);
          if (synced) {
            pendingFileList.value = [];
          }
        }
      });
    } else {
      hasSyncedUpload.value = false;
      pendingFileList.value = [];
    }
  };

  return {
    hasUploadComponent,
    isSettingFileList,
    handleFormDataChange,
    handleDialogVisibleChange,
    scheduleSyncUploadFileList,
  };
}
