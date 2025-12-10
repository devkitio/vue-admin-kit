<!--
 * @Date: 2025-10-31 15:39:12
 * @LastEditTime: 2025-10-31 17:22:48
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/layout/FormDialog/horizontal/index.vue
 * @Description: 水平布局的表单项渲染区域
-->
<script lang="ts" setup name="HorizontalFormDialog">
import { onBeforeUpdate, onUnmounted } from "vue";
import { ElRow, ElCol, ElFormItem } from "element-plus";
import type { FormDialogConfigItem } from "@/PageTemplate/types";

/**
 * - 渲染来自 FormDialog 的数据驱动表单项（水平布局）
 */

const props = defineProps<{
  // 解析后的表单配置
  resolvedFormConfig: FormDialogConfigItem[];
  // 标签宽度（父组件已调用 formatWidth 处理过）
  labelWidth: string;
  // 标签对齐位置
  labelPosition?: "left" | "right" | "top";

  // 动态组件映射与绑定
  getComponent: (type: string) => any;
  getComponentProps: (item: FormDialogConfigItem) => Record<string, any>;
  getComponentEvents: (item: FormDialogConfigItem) => Record<string, any>;

  // 供子组件向父组件获取本地数据
  handleGetLocalData: (func: (data: any) => void) => void;

  // 上传组件实例收集：父组件传入，用于维护实例列表
  registerUploadRef?: (el: any | null) => void;
  clearUploadRefs?: () => void;
}>();

// 每次更新前清空收集到的上传组件实例，避免重复引用
onBeforeUpdate(() => {
  props.clearUploadRefs?.();
});

// 卸载时也清理一次，避免脏数据残留
onUnmounted(() => {
  props.clearUploadRefs?.();
});

// 内部注册函数：仅在 el 不为空时上报实例
const internalRegisterUploadRef = (el: any | null) => {
  if (el && props.registerUploadRef) props.registerUploadRef(el);
};
</script>

<template>
  <el-row :gutter="40">
    <template v-for="item in resolvedFormConfig" :key="item.prop">
      <!--  上传组件：需要收集实例供父组件统一校验/上传 -->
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

      <!--  分隔线组件 -->
      <template v-else-if="item.type === 'line'">
        <el-col :span="item.span || 12">
          <component
            :is="getComponent(item.type)"
            v-bind="getComponentProps(item)"
            v-on="getComponentEvents(item)"
            :label-width="labelWidth"
            :label-position="labelPosition"
            @getLocalData="handleGetLocalData"
          />
        </el-col>
      </template>

      <!--  可动态增加的输入框组 -->
      <template v-else-if="item.type === 'inputGroup'">
        <el-col :span="item.span || 12">
          <component
            :is="getComponent(item.type)"
            v-bind="getComponentProps(item)"
            v-on="getComponentEvents(item)"
            :label-width="labelWidth"
            :label-position="labelPosition"
          />
        </el-col>
      </template>

      <!--  其他类型表单项（常规 el-form-item 包裹） -->
      <template v-else>
        <el-col :span="item.span || 12">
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
        </el-col>
      </template>
    </template>
  </el-row>
</template>

<style scoped></style>
