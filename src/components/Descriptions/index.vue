<!--
 * @Date: 2025-11-10 17:30:58
 * @LastEditTime: 2025-12-19 13:49:49
 * @FilePath: /PageTemplate/src/components/Descriptions/index.vue
 * @Description: 数据展示组件
-->
<script lang="ts" setup>
import { computed } from "vue";
import { SafeHtml } from "@/components/PageTemplate";
import { useDescriptionDict } from "./useDict";
import { useFileDialog } from "./useFileDialog";
import {
  applyCustomFormat,
  formatFieldValue,
  resolveRichText,
  resolvePlainValue,
} from "./utils";
import type { DescriptionItemConfig, DescriptionSectionConfig } from "./types";
import {
  ElDescriptions,
  ElDescriptionsItem,
  ElDialog,
  ElTable,
  ElTableColumn,
  ElButton,
  vLoading,
} from "element-plus";

// 注册指令
defineOptions({
  directives: { loading: vLoading },
});

const props = defineProps<{
  config: DescriptionSectionConfig[];
  data?: Record<string, unknown> | null;
}>();

// 当前行数据
const rowData = computed<Record<string, unknown>>(
  () => (props.data ?? {}) as Record<string, unknown>
);

// 字典管理
const { mergedDictData, isLoadingDict, resolveDictKey } = useDescriptionDict(
  () => props.config
);

// 文件弹窗管理
const {
  fileList,
  visible,
  closeDialog,
  getFilesByKey,
  showFileDialog,
  isPreviewableImage,
  handleDownload,
  getFileLinkLabel,
} = useFileDialog();

// 格式化字段值
const formatValue = (item: DescriptionItemConfig, value: unknown) => {
  if (item.format) {
    return applyCustomFormat(item, value, rowData.value);
  }
  return formatFieldValue(
    item,
    value,
    mergedDictData.value,
    isLoadingDict,
    resolveDictKey
  );
};
</script>

<template>
  <div v-loading="!data">
    <el-descriptions
      v-for="(item, index) in config"
      :key="index"
      :title="item.title"
      :column="item.column || 3"
      border
      :style="item.style || {}"
    >
      <el-descriptions-item
        v-for="(item2, index2) in item.children"
        :key="index2"
        :label="item2.label"
        :span="item2.span || 1"
        :label-width="item2.labelWidth || item.labelWidth || '200px'"
        :width="item.width || 500"
        :align="item2.align || item.align || 'left'"
        :label-align="item2.labelAlign || item.labelAlign || 'left'"
      >
        <!-- 文件类型 -->
        <template v-if="item2.type === 'file'">
          <div
            v-if="getFilesByKey(item2.value, rowData).length"
            class="cursor-pointer hover:text-[#f3a644]"
            @click="showFileDialog(item2.value, rowData)"
          >
            {{ getFileLinkLabel(item2.value, rowData) }}
          </div>
          <span v-else>暂无文件</span>
        </template>

        <!-- 富文本类型 -->
        <template v-else-if="item2.type === 'richText'">
          <SafeHtml :content="resolveRichText(data?.[item2.value])" />
        </template>

        <!-- 字典或自定义格式化 -->
        <template v-else-if="item2.dictType || item2.options || item2.format">
          <span>{{ formatValue(item2, data?.[item2.value]) }}</span>
        </template>

        <!-- 普通文本 -->
        <template v-else>
          <span>{{ resolvePlainValue(data?.[item2.value]) }}</span>
        </template>
      </el-descriptions-item>
    </el-descriptions>

    <el-dialog v-model="visible" title="文件列表" @close="closeDialog">
      <el-table :data="fileList" style="width: 100%">
        <el-table-column
          prop="preview"
          label="缩略图"
          width="180"
          align="center"
        >
          <template #default="{ row }">
            <img
              v-if="
                isPreviewableImage(
                  String(row?.originalName || row?.name || '')
                ) && row?.url
              "
              :src="row.url"
              alt="图片预览"
              style="width: 100px; height: auto"
            />
            <div v-else></div>
          </template>
        </el-table-column>
        <el-table-column prop="originalName" label="文件名" align="center" />
        <el-table-column prop="action" label="操作" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleDownload(row)"
              >下 载</el-button
            >
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="closeDialog">关 闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped></style>
