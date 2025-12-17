<script lang="ts" setup name="Drawer">
import { computed, ref } from "vue";
import { ElDrawer } from "element-plus";

const props = defineProps([
  "modelValue",
  "formOptions",
  "handleClose",
  "title",
]);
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

// 格式化宽度
const formatWidth = (width: string | number): string => {
  return typeof width === "number" ? `${width}px` : width;
};

function open() {
  show.value = true;
}
function close() {
  show.value = false;
}

defineExpose({
  open,
  close,
});
</script>

<template>
  <el-drawer
    v-model="show"
    direction="rtl"
    :size="formatWidth(formOptions?.drawerWidth || '80%')"
    destroy-on-close
    append-to-body
    :show-close="false"
    class="page-template-drawer px-4"
    @close="handleClose"
  >
    <template #header>
      <div class="drawerTitle">
        {{ title }}
        <div v-if="show" absolute class="close-button" @click="show = false">
          关闭
        </div>
      </div>
    </template>
    <slot />

    <template #footer>
      <slot name="footer" />
    </template>
  </el-drawer>
</template>

<style>
.page-template-drawer.el-drawer {
  overflow: visible !important;
}

.page-template-drawer .el-drawer__header {
  margin-bottom: 10px !important;
  overflow: visible !important;
}

.page-template-drawer .el-drawer__footer:empty {
  display: none;
}
</style>

<style scoped>
.close-button {
  padding: 20px 10px;
  text-align: center;
  height: 120px;
  width: 40px;
  line-height: 40px;
  font-size: 16px;
  font-weight: bold;
  background-color: #f59a23;
  border-radius: 5px 0px 0px 5px;
  color: #fff;
  left: -76px;
  top: 200px;
  cursor: pointer;
  border: 2px solid #fff !important;
  border-right: none !important;
  overflow: hidden;
}

.drawerTitle {
  display: flex;
  align-items: center;
  border-bottom: 2px solid #f59a23;
  border-radius: 10px;
  padding-left: 20px;
  padding-bottom: 8px;
  padding-top: 20px;
  position: sticky;
  top: 0;
  background-color: #fff;
  z-index: 10;
  margin: 0;
  font-weight: 700;
}
</style>
