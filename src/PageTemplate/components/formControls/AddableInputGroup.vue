<!--
 * @Date: 2025-11-06 09:20:41
 * @LastEditTime: 2025-11-10 14:59:38
 * @FilePath: /ruoyi-36000Mng/src/components/PageTemplate/components/formControls/AddableInputGroup.vue
 * @Description: 可增加的输入框组 增加多个输入框，返回逗号分割字符串
-->

<template>
  <div flex w-full gap-4>
    <div flex-1 flex-col>
      <div
        v-for="(item, index) in displayItems"
        :key="index"
        flex
        items-center
        gap-3
        mb-2
      >
        <el-input
          class="flex-1"
          :model-value="item"
          @update:model-value="updateValue(index, $event)"
          :placeholder="placeholder"
          clearable
          @keyup.enter="emit('enter')"
          :size="formItemSize || ''"
        />
        <el-button
          v-if="displayItems.length > minItemCount"
          link
          type="danger"
          :size="formItemSize || ''"
          @click="removeValue(index)"
        >
          删除
        </el-button>
      </div>
    </div>
    <el-button
      type="primary"
      plain
      :size="formItemSize || ''"
      @click="appendValue"
      >增加</el-button
    >
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { ElInput, ElButton } from "element-plus";
import { useInjectedFormItemSize } from "@/shared/hooks/useFormItemSize";

const formItemSize = useInjectedFormItemSize("");

const props = withDefaults(
  defineProps<{
    modelValue?: string | string[];
    placeholder?: string;
    separator?: string;
    minCount?: number;
  }>(),
  {
    modelValue: "",
    separator: ",",
    minCount: 1,
  }
);

const emit = defineEmits<{
  "update:modelValue": [value: string | string[]];
  enter: [];
}>();

// 当前值类型标记（字符串拼接或数组）
const modelFormat = ref<"string" | "array">(
  Array.isArray(props.modelValue) ? "array" : "string"
);
// 最少展示的输入框数量
const minItemCount = computed(() => Math.max(1, props.minCount || 1));

// 将外部值转换为字符串数组
const normalizeValues = (input: string | string[] | undefined): string[] => {
  if (Array.isArray(input)) {
    return input.map((item) => (item ?? "").toString());
  }
  if (typeof input === "string") {
    if (!input) return [];
    return input.split(props.separator).map((item) => item.trim());
  }
  if (input == null) {
    return [];
  }
  return [String(input)];
};

const items = ref<string[]>([]);

// 初始化/重置渲染数据
const syncItems = (source?: string | string[]) => {
  const parsed = normalizeValues(source ?? props.modelValue);
  items.value = (
    parsed.length ? parsed : new Array(minItemCount.value).fill("")
  ).map((item) => item ?? "");
};

syncItems();

watch(
  () => props.modelValue,
  (val) => {
    if (Array.isArray(val)) {
      modelFormat.value = "array";
    }
    const parsed = normalizeValues(val);
    const normalized = (
      parsed.length ? parsed : new Array(minItemCount.value).fill("")
    ).map((item) => item ?? "");
    if (!arraysEqual(normalized, items.value)) {
      items.value = normalized;
    }
  }
);

const displayItems = computed(() => items.value);

// 将内部数组回写给父组件
function emitValue(list = items.value) {
  const sanitized = list.map((item) => (item ?? "").trim());
  const allEmpty = sanitized.every((item) => item === "");

  if (modelFormat.value === "array") {
    emit("update:modelValue", allEmpty ? [] : sanitized);
  } else {
    emit("update:modelValue", allEmpty ? "" : sanitized.join(props.separator));
  }
}

function updateValue(index: number, val: string) {
  const next = [...items.value];
  next[index] = val;
  items.value = next;
  emitValue(next);
}

function appendValue() {
  items.value = [...items.value, ""];
}

// 删除指定输入框（保留最小数量）
function removeValue(index: number) {
  if (items.value.length <= minItemCount.value) return;
  const next = items.value.filter((_, idx) => idx !== index);
  items.value = next.length ? next : new Array(minItemCount.value).fill("");
  emitValue(items.value);
}

// 判断两个数组内容是否一致
function arraysEqual(a: string[], b: string[]) {
  if (a.length !== b.length) return false;
  return a.every((item, index) => item === b[index]);
}
</script>
