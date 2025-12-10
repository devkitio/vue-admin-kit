<!--
 * @Date: 2025-10-31 16:20:00
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/layout/FormDialog/vertical/index.vue
 * @Description: 竖向排列的表单项渲染区域（按列数垂直分配：i % columns）
-->
<script lang="ts" setup name="VerticalFormDialog">
import { computed, onBeforeUpdate, onUnmounted } from "vue";
import { ElRow, ElCol, ElFormItem } from "element-plus";
import type { FormDialogConfigItem } from "@/PageTemplate/types";

const props = defineProps<{
  // 表单配置（已过滤可见项）
  resolvedFormConfig: FormDialogConfigItem[];
  // 标签宽度/位置
  labelWidth: string;
  labelPosition?: "left" | "right" | "top";

  // 列数（建议传入能整除 24 的值：1/2/3/4/6/8/12/24）
  columns?: number;

  // 动态组件映射与绑定
  getComponent: (type: string) => any;
  getComponentProps: (item: FormDialogConfigItem) => Record<string, any>;
  getComponentEvents: (item: FormDialogConfigItem) => Record<string, any>;

  // 子组件向父组件请求表单数据
  handleGetLocalData: (func: (data: any) => void) => void;

  // 上传实例收集
  registerUploadRef?: (el: any | null) => void;
  clearUploadRefs?: () => void;
}>();

// 列数与列宽
const colCount = computed(() => Math.max(1, Number(props.columns) || 1));
const colSpan = computed(() => {
  const span = Math.floor(24 / colCount.value);
  return Math.max(1, Math.min(24, span));
});

// 将线性数据按列数进行竖向分配：第 i 条落在 i % columns 列
const columnsData = computed(() => {
  const cols = Array.from(
    { length: colCount.value },
    () => [] as FormDialogConfigItem[]
  );
  (props.resolvedFormConfig || []).forEach((item, index) => {
    const colIndex = index % colCount.value;
    cols[colIndex].push(item);
  });
  return cols;
});

// 更新前/卸载时清空上传组件实例，避免重复引用
onBeforeUpdate(() => props.clearUploadRefs?.());
onUnmounted(() => props.clearUploadRefs?.());

// 内部注册上传组件实例
const internalRegisterUploadRef = (el: any | null) => {
  if (el && props.registerUploadRef) props.registerUploadRef(el);
};
</script>

<template>
  <el-row :gutter="40">
    <!-- 外层列容器：每列一个 el-col，列内纵向堆叠表单项 -->
    <el-col v-for="(col, colIdx) in columnsData" :key="colIdx" :span="colSpan">
      <div>
        <!-- 列内按顺序渲染项，遵循：i % columns 的竖向分配规则 -->
        <template v-for="item in col" :key="item.prop">
          <!-- 上传组件（需收集实例） -->
          <template v-if="item.type === 'upload' || item.type === 'uploadCard'">
            <component
              :is="getComponent(item.type)"
              v-bind="getComponentProps(item)"
              v-on="getComponentEvents(item)"
              :label-width="labelWidth"
              :label-position="labelPosition"
              :ref="internalRegisterUploadRef"
            />
          </template>

          <!-- 分隔线组件（列内全宽显示） -->
          <template v-else-if="item.type === 'line'">
            <component
              :is="getComponent(item.type)"
              v-bind="getComponentProps(item)"
              v-on="getComponentEvents(item)"
              :label-width="labelWidth"
              :label-position="labelPosition"
              @getLocalData="handleGetLocalData"
            />
          </template>

          <!-- 可动态增加的输入框组（列内全宽显示） -->
          <template v-else-if="item.type === 'inputGroup'">
            <component
              :is="getComponent(item.type)"
              v-bind="getComponentProps(item)"
              v-on="getComponentEvents(item)"
              :label-width="labelWidth"
              :label-position="labelPosition"
            />
          </template>

          <!-- 其他常规表单项 -->
          <template v-else>
            <el-form-item
              :label="item.label"
              :prop="item.prop"
              style="width: 100%"
            >
              <component
                :is="getComponent(item.type)"
                v-bind="getComponentProps(item)"
                v-on="getComponentEvents(item)"
                @getLocalData="handleGetLocalData"
              />
            </el-form-item>
          </template>
        </template>
      </div>
    </el-col>
  </el-row>
</template>

<style scoped></style>
