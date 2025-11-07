<template>
  <div class="demo-container">
    <h2>组合使用示例</h2>
    <p>PageTemplate + Table 完整示例</p>

    <el-alert
      title="开发提示"
      type="info"
      :closable="false"
      style="margin-bottom: 20px"
    >
      这是一个简单的示例，演示如何在本地开发环境中使用组件。 实际项目中需要配置
      API、字典、权限等。
    </el-alert>

    <div class="simple-list">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>用户列表</span>
            <el-button type="primary" size="small">新增</el-button>
          </div>
        </template>

        <Table :columns="columns" :data="tableData" :loading="false" />
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

const columns = ref([
  { field: "id", title: "ID", width: 80 },
  { field: "name", title: "姓名", width: 120 },
  { field: "email", title: "邮箱", minWidth: 180 },
  { field: "status", title: "状态", width: 100 },
  { field: "createTime", title: "创建时间", width: 180 },
]);

const tableData = ref([
  {
    id: 1,
    name: "张三",
    email: "zhangsan@example.com",
    status: "正常",
    createTime: "2024-01-01 10:00:00",
  },
  {
    id: 2,
    name: "李四",
    email: "lisi@example.com",
    status: "正常",
    createTime: "2024-01-02 11:00:00",
  },
]);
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.simple-list {
  margin-top: 20px;
}
</style>
