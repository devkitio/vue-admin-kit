<template>
  <div class="demo-container">
    <h2>PageTemplate 基础示例</h2>
    <p>完整的 CRUD 页面模板</p>

    <PageTemplate
      :columns="columns"
      :searchConfig="searchConfig"
      :api="api"
      :formConfig="formConfig"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";

// 表格列配置
const columns = ref([
  { field: "id", title: "ID", width: 80 },
  { field: "name", title: "姓名", width: 120 },
  { field: "email", title: "邮箱", minWidth: 180 },
  { field: "status", title: "状态", width: 100 },
  { field: "createTime", title: "创建时间", width: 180 },
]);

// 搜索表单配置
const searchConfig = ref({
  formItems: [
    {
      field: "name",
      label: "姓名",
      component: "el-input",
      props: { placeholder: "请输入姓名" },
    },
    {
      field: "status",
      label: "状态",
      component: "el-select",
      props: { placeholder: "请选择状态" },
      options: [
        { label: "正常", value: "0" },
        { label: "停用", value: "1" },
      ],
    },
  ],
});

// API 配置（模拟）
const api = ref({
  list: "/api/user/list",
  add: "/api/user/add",
  edit: "/api/user/edit",
  delete: "/api/user/delete",
});

// 表单配置
const formConfig = ref({
  formItems: [
    {
      field: "name",
      label: "姓名",
      component: "el-input",
      rules: [{ required: true, message: "请输入姓名" }],
    },
    {
      field: "email",
      label: "邮箱",
      component: "el-input",
      rules: [
        { required: true, message: "请输入邮箱" },
        { type: "email", message: "请输入正确的邮箱格式" },
      ],
    },
    {
      field: "status",
      label: "状态",
      component: "el-select",
      props: { placeholder: "请选择状态" },
      options: [
        { label: "正常", value: "0" },
        { label: "停用", value: "1" },
      ],
    },
  ],
});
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
