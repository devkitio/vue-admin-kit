<!--
 * @Date: 2025-11-06 09:20:41
 * @LastEditTime: 2025-11-10 15:00:20
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/components/formControls/InputGroup.vue
 * @Description: 可动态增加的输入框组  
 -->

<script lang="ts" setup name="InputGroup">
import { computed, inject, onMounted } from "vue";

const formItemSize = inject<"small" | "default" | "large" | "">("formItemSize");

// 定义组件的 props 类型
interface Props {
  modelValue?: any[];
  item: {
    children: Array<{
      prop: string;
      type: string;
      label: string;
      [key: string]: any;
    }>;
  };
  labelWidth?: string;
  labelPosition?: "left" | "right" | "top";
}

const props = defineProps<Props>();
const emit = defineEmits<{
  "update:modelValue": [value: any[]];
}>();

// 将对象转换为数组格式的辅助函数
const convertObjectToArray = (obj: Record<string, any>) => {
  return Object.entries(obj)
    .map(([key, value]) => {
      const childConfig = props.item.children.find(
        (child) => child.prop === key
      );
      return childConfig
        ? {
            prop: key,
            value,
            type: childConfig.type,
            label: childConfig.label,
          }
        : null;
    })
    .filter(Boolean);
};

// 将数组转换为对象格式的辅助函数
const convertArrayToObject = (arr: Array<{ prop: string; value: any }>) => {
  return arr.reduce((acc, item) => {
    acc[item.prop] = item.value;
    return acc;
  }, {} as Record<string, any>);
};

// 规范化输入数据，确保都是数组格式
const normalizeData = (data: any[]) => {
  return data.map((item) => {
    // 如果已经是数组格式，直接返回
    if (Array.isArray(item)) {
      return item;
    }
    // 如果是对象格式，转换为数组格式
    return convertObjectToArray(item);
  });
};

const localFormData = computed({
  get: () => {
    if (!props.modelValue || !Array.isArray(props.modelValue)) {
      return [];
    }
    return normalizeData(props.modelValue);
  },
  set: (val: any[][]) => {
    // 将数组格式转换回对象格式发出事件
    const result = val.map((group) => {
      if (Array.isArray(group)) {
        return convertArrayToObject(group);
      }
      return group;
    });
    emit("update:modelValue", result);
  },
});

// 初始化默认数据
const initializeDefaultData = () => {
  if (!props.modelValue?.length) {
    const defaultGroup = props.item.children.map((child) => ({
      ...child,
      value: "",
    }));
    emit("update:modelValue", [convertArrayToObject(defaultGroup)]);
  }
};

// 添加新的输入组
const addNewGroup = () => {
  const currentData = props.modelValue || [];
  const newGroup = props.item.children.reduce((acc, child) => {
    acc[child.prop] = "";
    return acc;
  }, {} as Record<string, any>);

  const updatedData = [...currentData, newGroup];
  emit("update:modelValue", updatedData);
};

// 删除指定的输入组
const removeGroup = (index: number) => {
  const currentData = props.modelValue || [];
  if (currentData.length <= 1) {
    // 至少保留一个组
    return;
  }

  const updatedData = currentData.filter((_, i) => i !== index);
  emit("update:modelValue", updatedData);
};

// 更新特定输入项的值
const updateItemValue = (
  groupIndex: number,
  itemIndex: number,
  newValue: any
) => {
  const currentData = [...(props.modelValue || [])];
  const normalizedData = normalizeData(currentData);

  if (normalizedData[groupIndex] && normalizedData[groupIndex][itemIndex]) {
    normalizedData[groupIndex][itemIndex].value = newValue;

    // 转换回对象格式并发射事件
    const result = normalizedData.map((group) => convertArrayToObject(group));
    emit("update:modelValue", result);
  }
};

// 在组件挂载时初始化默认数据
onMounted(() => {
  initializeDefaultData();
});
</script>

<template>
  <el-form
    ref="formRef"
    :model="localFormData"
    :label-width="props.labelWidth"
    style="width: 100%"
    :validate-on-rule-change="false"
    :label-position="(props.labelPosition as 'left' | 'right' | 'top') || 'right'"
    :size="formItemSize"
  >
    <template v-for="(group, groupIndex) in localFormData" :key="groupIndex">
      <div class="form-group">
        <el-button
          v-if="localFormData.length > 1"
          type="danger"
          size="default"
          icon="Delete"
          circle
          class="delete-group-btn"
          title="删除此组"
          @click="removeGroup(groupIndex)"
        />
        <template v-for="(field, itemIndex) in group" :key="itemIndex">
          <el-form-item
            :label="field.label"
            :prop="`localFormData.${groupIndex}.${itemIndex}.value`"
          >
            <el-input
              v-if="field.type === 'input'"
              :model-value="field.value"
              :placeholder="`请输入${field.label}`"
              @input="updateItemValue(groupIndex, itemIndex, $event)"
            />
            <el-input
              v-else-if="field.type === 'textarea'"
              type="textarea"
              :rows="3"
              :model-value="field.value"
              :placeholder="`请输入${field.label}`"
              @input="updateItemValue(groupIndex, itemIndex, $event)"
            />
          </el-form-item>
        </template>
      </div>
      <div v-if="groupIndex === localFormData.length - 1" class="group-actions">
        <el-button
          type="primary"
          :size="formItemSize"
          icon="Plus"
          @click="addNewGroup"
        >
          添加
        </el-button>
      </div>
    </template>
  </el-form>
</template>

<style lang="scss" scoped>
.form-group {
  position: relative;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  padding: 16px;
  margin-bottom: 16px;

  .delete-group-btn {
    position: absolute;
    top: -12px;
    right: -12px;
    z-index: 10;
    opacity: 0.8;
    transition: opacity 0.3s ease;
    font-size: 16px;

    &:hover {
      opacity: 1;
    }
  }

  .el-form-item {
    margin-bottom: 18px;

    &:last-child {
      margin-bottom: 0;
    }
  }
}

.group-actions {
  margin-top: 16px;
  margin-bottom: 16px;
  text-align: center;

  .el-button {
    margin: 0 8px;
  }
}
</style>
