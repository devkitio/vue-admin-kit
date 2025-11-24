<!--
 * @Date: 2025-11-24 13:59:48
 * @LastEditTime: 2025-11-24 14:17:31
 * @FilePath: /ruoyi/PageTemplate/examples/demo/components/TableDemo.vue
 * @Description:  Table 独立使用示例
-->
<template>
  <div class="demo-container">
    <h2>Table 独立使用示例</h2>
    <el-alert
      title="提示"
      type="success"
      :closable="false"
      show-icon
      class="mb-3"
    >
      直接通过 useState 提供 pageData，即便只有 Table
      组件也能获得与项目一致的工具栏、分页、权限控制体验。
    </el-alert>

    <Table @checkbox="handleSelectionChange" />

    <el-divider />

    <el-descriptions title="当前选中" size="small" :column="1">
      <el-descriptions-item>
        <el-tag v-if="selectedRows.length" type="warning">
          {{ selectedRows.length }} 条：{{
            selectedRows.map((item) => item.name).join("，")
          }}
        </el-tag>
        <span v-else>暂无选中数据</span>
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { useState } from "@/PageTemplate/hooks/useState";
import { createCustomerStore } from "./mock/useMockCustomerApi.ts";

const selectedRows = ref<any[]>([]);
const { api } = createCustomerStore();

const { data, getData } = useState({
  api,
  columnsConfig: [
    { type: "checkbox", width: 48 },
    { field: "name", title: "客户", minWidth: 140 },
    { field: "industry", title: "行业", width: 120 },
    { field: "contacts", title: "联系人", width: 110 },
    { field: "phone", title: "电话", width: 150 },
    { field: "status", title: "状态", width: 110 },
    { field: "updateTime", title: "更新时间", minWidth: 180 },
  ],
  tableOptions: {
    tableOperationConfig: [
      {
        title: "刷新数据",
        icon: "Refresh",
        fixed: "left",
        onClick: () => getData(api.list),
      },
      {
        title: "批量标记成交",
        type: "primary",
        fixed: "left",
        disabled: () => selectedRows.value.length === 0,
        onClick: () => {
          selectedRows.value.forEach((item) => {
            item.status = "done";
          });
          ElMessage.success("已模拟批量成交");
        },
      },
    ],
    operateColumns: [
      {
        title: "标记完成",
        type: "success",
        link: true,
        hasPermi: ["*:*:*"],
        onClick: (row: any) => {
          row.status = "done";
          row.updateTime = new Date()
            .toISOString()
            .replace("T", " ")
            .slice(0, 19);
          ElMessage.success(`已完成：${row.name}`);
        },
      },
      {
        title: "删除",
        type: "danger",
        link: true,
        hasPermi: ["*:*:*"],
        onClick: (row: any) => data.delData(api.delete, api.list, row, "id"),
      },
    ],
  },
  params: {
    pageNum: 1,
    pageSize: 6,
  },
});

onMounted(() => {
  getData(api.list);
});

const handleSelectionChange = (records: any[]) => {
  selectedRows.value = records;
};
</script>

<style scoped>
.demo-container {
  padding: 20px;
}

.mb-3 {
  margin-bottom: 12px;
}
</style>
