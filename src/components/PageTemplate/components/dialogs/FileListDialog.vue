<!--
 * @Date: 2025-11-10 17:30:58
 * @LastEditTime: 2025-11-27 11:04:14
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/dialogs/FileListDialog.vue
 * @Description: 文件列表弹窗
-->
<script lang="ts" setup name="FileListDialog">
import { ref, computed } from "vue";
import { ElDialog, ElTable, ElTableColumn, ElButton } from "element-plus";

const props = defineProps(["modelValue", "fileList", "tablecolumnList"]);
const emit = defineEmits(["update:modelValue"]);
const innerValue = ref(false);

const show = computed({
  get: () => {
    return props.modelValue !== undefined ? props.modelValue : innerValue.value;
  },
  set: (val) => {
    if (props.modelValue !== undefined) {
      emit("update:modelValue", val);
    } else {
      innerValue.value = val;
    }
  },
});

function open() {
  show.value = true;
}
function close() {
  show.value = false;
}

// 判断是否为可预览图片
const isPreviewableImage = (fileName?: string) => {
  if (!fileName) return false;
  return [".png", ".jpg", ".jpeg", ".gif", ".bmp", ".webp"].some((ext) =>
    fileName.toLowerCase().endsWith(ext)
  );
};

// 关闭文件弹窗
const closeDialog = () => {};

// 执行文件下载
const handleDownload = (row: Record<string, unknown>) => {
  if (typeof document === "undefined") return;

  const url = typeof row.url === "string" ? row.url : "";
  if (!url) return;

  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  const target =
    typeof row.originalName === "string"
      ? row.originalName
      : typeof row.name === "string"
      ? row.name
      : "";
  if (target) {
    link.download = target;
  }

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

defineExpose({
  open,
  close,
});
</script>

<template>
  <div>
    <el-dialog v-model="show" title="文件列表" @close="closeDialog">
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
        <el-table-column
          v-for="(item, index) in tablecolumnList"
          :key="index"
          :prop="item.value"
          :label="item.name"
          align="center"
        />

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
          <el-button type="primary" @click="show = false"> 关 闭 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped></style>
