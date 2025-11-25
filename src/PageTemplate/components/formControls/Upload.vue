<!--
 * @Date: 2025-10-21 10:54:03
 * @LastEditTime: 2025-10-27 16:30:31
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/components/Upload.vue
 * @Description: 上传组件
-->
<script lang="ts" setup name="upload">
import { withDefaults } from "vue";
import { View, Upload, InfoFilled } from "@element-plus/icons-vue";
import { useUploadManager } from "./Upload/useUploadManager";
import type { UploadProps } from "./Upload/types";

const props = withDefaults(defineProps<UploadProps>(), {
  modelValue: () => ({}),
  labelPosition: "right",
});

const {
  formRef,
  formItemSize,
  formRules,
  localFormData,
  pendingUploads,
  uploadDialogData,
  allFilesList,
  uploadFunc,
  uploadDialogOPen,
  handleFileSelect,
  handleDownload,
  handleRemove,
  confirm,
  validate,
  setFileList,
  startUploadTask,
  closeDialog,
} = useUploadManager(props);

defineExpose({
  validate,
  resetFields: () => {
    formRef.value?.resetFields();
  },
  localFormData,
  item: props.item,
  setFileList,
  startUploadTask,
});
</script>

<template>
  <div w-full>
    <el-form
      ref="formRef"
      :model="localFormData"
      :rules="formRules"
      :label-width="props.labelWidth"
      style="width: 100%"
      :validate-on-rule-change="false"
      :label-position="labelPosition || 'right'"
      :size="formItemSize"
    >
      <el-row :gutter="40">
        <template
          v-for="(config, index) in props.item.uploadConfigList"
          :key="index"
        >
          <el-col :span="config.span || 12">
            <el-form-item
              :label="config.label"
              :prop="config.bizType"
              :required="config.required"
            >
              <el-button
                type="primary"
                :icon="Upload"
                :size="formItemSize"
                @click="uploadFunc(config)"
              >
                上传
              </el-button>
              <el-button
                type="default"
                :icon="View"
                :size="formItemSize"
                @click="uploadDialogOPen(config)"
              >
                <div class="ml-1 text-3">
                  查看文件
                  {{ allFilesList[config?.bizType]?.length }}
                </div>
              </el-button>
            </el-form-item>
          </el-col>
        </template>
      </el-row>
    </el-form>

    <el-dialog
      v-model="uploadDialogData.visible"
      :title="uploadDialogData.title"
      @close="closeDialog"
    >
      <div flex items-center justify-between mb-4>
        <view>
          <el-icon top="0.3"><InfoFilled /></el-icon>
          <view>
            支持上传{{ uploadDialogData.currentItem?.accept }}格式文件上传
            <span v-if="uploadDialogData.currentItem?.limit"
              >最多可上传{{ uploadDialogData.currentItem?.limit }}个文件</span
            >
          </view>
        </view>
        <el-button
          type="primary"
          :size="formItemSize"
          @click="handleFileSelect"
        >
          选择文件
        </el-button>
      </div>

      <el-table
        :data="allFilesList[uploadDialogData.currentItem?.bizType]"
        style="width: 100%"
      >
        <el-table-column
          prop="preview"
          label="缩略图"
          width="180"
          align="center"
        >
          <template #default="{ row }">
            <img
              v-if="
                ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp'].some((ext) =>
                  String(row?.name || '')
                    .toLowerCase()
                    .endsWith(ext)
                )
              "
              :src="row.url"
              alt="图片预览"
              style="width: 100px; height: auto"
            />
            <div v-else></div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="文件名" align="center" />
        <el-table-column prop="size" label="文件大小" align="center" />
        <el-table-column prop="action" label="操作" align="center">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              :size="formItemSize"
              @click="handleDownload(row)"
              >下载</el-button
            >
            <el-button
              link
              type="danger"
              :size="formItemSize"
              @click="handleRemove(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <el-button
            :size="formItemSize"
            type="primary"
            :disabled="
              !pendingUploads[uploadDialogData.currentItem.bizType] ||
              (pendingUploads[uploadDialogData.currentItem.bizType] &&
                pendingUploads[uploadDialogData.currentItem.bizType].length ==
                  0)
            "
            @click="confirm"
          >
            确认选择
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.el-row {
  margin: 0 !important;
}
</style>
