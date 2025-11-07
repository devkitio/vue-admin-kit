<template>
  <div class="demo-container">
    <h2>Table 独立使用示例</h2>
    <p>高级表格组件</p>

    <Table
      :columns="columns"
      :data="tableData"
      :loading="loading"
      @selection-change="handleSelectionChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const columns = ref([
  { type: "checkbox", width: 50 },
  { field: "id", title: "ID", width: 80 },
  { field: "name", title: "姓名", width: 120 },
  { field: "email", title: "邮箱", minWidth: 180 },
  { field: "createTime", title: "创建时间", width: 180 },
]);

const tableData = ref([
  {
    id: 1,
    name: "张三",
    email: "zhangsan@example.com",
    createTime: "2024-01-01 10:00:00",
  },
  {
    id: 2,
    name: "李四",
    email: "lisi@example.com",
    createTime: "2024-01-02 11:00:00",
  },
  {
    id: 3,
    name: "王五",
    email: "wangwu@example.com",
    createTime: "2024-01-03 12:00:00",
  },
]);

const loading = ref(false);

const handleSelectionChange = (selection: any) => {
  console.log("选中的数据：", selection);
};
</script>

<style scoped>
.demo-container {
  padding: 20px;
}

h2 {
  margin-bottom: 10px;
}

p {
  color: #666;
  margin-bottom: 20px;
}
</style>
