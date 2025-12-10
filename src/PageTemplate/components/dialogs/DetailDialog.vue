<!--
 * @Date: 2025-09-12 17:08:06
 * @LastEditTime: 2025-12-10 09:31:30
 * @FilePath: /ruoyi/PageTemplate/src/PageTemplate/components/dialogs/DetailDialog.vue
 * @Description: 详情对话框
-->
<template>
  <!-- <el-drawer v-model="visible" title="查看详情" direction="rtl" size="60%" :before-close="handleClose" :close-on-click-modal="true"> -->
  <DrawerComponent
    v-model="visible"
    :handleClose="handleClose"
    title="查看详情"
    :formOptions="{
      ...formOptions,
      drawerWidth: formOptions?.detailDrawerWidth || formOptions?.labelWidth,
    }"
  >
    <div
      v-loading="loading"
      element-loading-text="加载中..."
      style="min-height: 500px"
    >
      <div v-if="!loading" style="padding: 20px">
        <slot name="detail" :detailData="detailData">
          <!-- 默认详情显示 -->
          <template v-if="formConfig?.length">
            <el-descriptions :column="4" border>
              <template v-for="item in formConfig" :key="item.prop">
                <el-descriptions-item
                  :label="item.label"
                  :label-width="detailLabelWidth"
                  :span="getDetailSpan(item.span)"
                >
                  <template
                    v-if="
                      (item.type === 'select' || item.type === 'radio') &&
                      (('options' in item && item.options) ||
                        ('dictType' in item && item.dictType))
                    "
                  >
                    {{
                      getSelectLabel(
                        item.prop ? detailData[item.prop] : "",
                        getOptions(item)
                      )
                    }}
                  </template>
                  <template v-else>
                    <SafeHtml
                      :content="(item.prop ? detailData[item.prop] : '') || ''"
                    />
                  </template>
                </el-descriptions-item>
              </template>
            </el-descriptions>
          </template>
        </slot>
      </div>
    </div>
    <!-- </el-drawer> -->
  </DrawerComponent>
</template>

<script lang="ts" setup>
import { computed } from "vue";
import { ElDescriptions, ElDescriptionsItem, ElLoading } from "element-plus";

// 注册 v-loading 指令
const vLoading = ElLoading.directive;
import { FormDialogConfigItem } from "../../types/index";
import { useDictReactive } from "@/shared/hooks/useDict";
import DrawerComponent from "./Drawer.vue";
import type { ConfigOptions } from "@/shared/hooks/usePage";
import SafeHtml from "../formControls/SafeHtml.vue";

const props = defineProps<{
  modelValue: boolean;
  detailData: Record<string, any>;
  formConfig?: FormDialogConfigItem[];
  loading?: boolean;
  formOptions?: ConfigOptions;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  close: [];
}>();

// 双向绑定显示状态
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});

// 获取所有需要字典的字段类型（排除远程搜索的下拉项，避免页面初始即触发远程请求）
const dictTypes = computed(() => {
  if (!props.formConfig?.length) return [] as string[];

  return props.formConfig
    .filter((item) => {
      // 仅处理带有字典类型的表单项
      const hasDict = "dictType" in item && (item as any).dictType;
      if (!hasDict) return false;

      //下拉搜索不参与预加载，防止页面加载时就请求
      if ("type" in item && item.type === "selectChange") {
        return false;
      }

      // 远程搜索型下拉不参与预加载，防止页面加载时就请求
      const isRemote = "remote" in item && (item as any).remote === true;
      return !isRemote;
    })
    .map((item) => (item as any).dictType as string);
});

// 响应式字典加载
const { dictData, loading: dictLoading } = useDictReactive(...dictTypes.value);

const detailLabelWidth = computed(() => {
  const baseWidth = props.formOptions?.labelWidth;
  if (baseWidth == null || baseWidth === "") {
    return undefined;
  }

  const resolvedWidth =
    typeof baseWidth === "number" ? baseWidth : parseFloat(baseWidth);
  if (Number.isNaN(resolvedWidth)) {
    return typeof baseWidth === "string" ? baseWidth : undefined;
  }

  return `${resolvedWidth + 10}px`;
});

// 获取选项数据（支持字典和直接配置）
const getOptions = (
  item: FormDialogConfigItem
): Array<{ label: string; value: any }> => {
  // 优先使用字典数据
  if ("dictType" in item && item.dictType) {
    const dictOptions = dictData.value[item.dictType] || [];
    return dictOptions.map((opt) => ({
      label: opt.label,
      value: opt.value,
    }));
  }

  // 检查是否有 options 属性（用于 select 和 radio 类型）
  if ("options" in item && item.options) {
    return item.options;
  }

  return [];
};

// 获取选择器显示标签
function getSelectLabel(
  value: any,
  options: Array<{ label: string; value: any }>
) {
  const hasLoadingDict = Object.keys(dictLoading.value).some(
    (key) => dictLoading.value[key]
  );
  if (hasLoadingDict && (!options || options.length === 0)) {
    return "";
  }

  if (!options?.length) {
    return value || "";
  }

  // 尝试精确匹配
  let option = options.find((opt) => opt.value === value);

  // 如果精确匹配失败，尝试类型转换后匹配
  if (!option && value != null) {
    // 尝试字符串转换匹配
    const valueStr = String(value);
    option = options.find((opt) => String(opt.value) === valueStr);

    // 尝试数字转换匹配
    if (!option && !isNaN(Number(value))) {
      const valueNum = Number(value);
      option = options.find((opt) => Number(opt.value) === valueNum);
    }
  }

  return option ? option.label : value || "";
}

// 关闭弹窗
function handleClose() {
  visible.value = false;
  emit("close");
}

const getDetailSpan = (span?: number) => {
  const spanValue = Number(span) || 0;
  if (spanValue === 24) return 4;
  if (spanValue === 18) return 3;
  if (spanValue === 12) return 2;
  if (spanValue === 6) return 1;
};
</script>

<style scoped>
:deep(.el-descriptions__label) {
  vertical-align: top;
}

:deep(
    .el-descriptions__label:has(+ .el-descriptions__content div:not(:empty))
  ) {
  padding-top: 20px;
  padding-bottom: 20px;
}
</style>
