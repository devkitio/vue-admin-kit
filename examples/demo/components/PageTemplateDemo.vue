<!--
 * @Date: 2025-11-07 09:39:39
 * @LastEditTime: 2025-11-11 11:02:39
 * @FilePath: /ruoyi/PageTemplate/examples/demo/components/PageTemplateDemo.vue
 * @Description: PageTemplate 基础示例
-->
<template>
  <div class="demo-container">
    <h2>PageTemplate 基础示例</h2>
    <p>完整的 CRUD 页面模板</p>

    <PageTemplate ref="pageTemplateRef">
      <template #table>
        <Table ref="tableRef" />
      </template>
    </PageTemplate>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useState } from "@/PageTemplate/hooks/useState";

const pageTemplateRef = ref();
const tableRef = ref();

// 使用 useState 配置页面数据（自动 provide 给 PageTemplate）
const { data, getData, autoIntegrateOperations } = useState({
  // 搜索配置
  searchConfig: {
    config: [
      {
        prop: "name",
        label: "姓名",
        type: "input",
        props: { placeholder: "请输入姓名" },
      },
      {
        prop: "status",
        label: "状态",
        type: "select",
        props: { placeholder: "请选择状态" },
        options: [
          { label: "正常", value: "0" },
          { label: "停用", value: "1" },
        ],
      },
    ],
  },

  // 表单配置
  formConfig: {
    config: [
      {
        prop: "name",
        label: "姓名",
        type: "input",
        rules: [{ required: true, message: "请输入姓名" }],
      },
      {
        prop: "email",
        label: "邮箱",
        type: "input",
        rules: [
          { required: true, message: "请输入邮箱" },
          { type: "email", message: "请输入正确的邮箱格式" },
        ],
      },
      {
        prop: "status",
        label: "状态",
        type: "select",
        props: { placeholder: "请选择状态" },
        options: [
          { label: "正常", value: "0" },
          { label: "停用", value: "1" },
        ],
      },
    ],
  },

  // 表格列配置
  columnsConfig: [
    { type: "checkbox", width: 50 },
    { field: "id", title: "ID", width: 80 },
    { field: "name", title: "姓名", width: 120 },
    { field: "email", title: "邮箱", minWidth: 180 },
    { field: "status", title: "状态", width: 100 },
    { field: "createTime", title: "创建时间", width: 180 },
  ],
});

// 模拟 API
const api = {
  list: async (params: any) => {
    console.log("查询参数：", params);
    return {
      code: 200,
      rows: [
        {
          id: 1,
          name: "张三",
          email: "zhangsan@example.com",
          status: "0",
          createTime: "2024-01-01 10:00:00",
        },
        {
          id: 2,
          name: "李四",
          email: "lisi@example.com",
          status: "1",
          createTime: "2024-01-02 11:00:00",
        },
      ],
      total: 2,
    };
  },
  add: async (data: any) => {
    console.log("新增数据：", data);
    return { code: 200, msg: "新增成功" };
  },
  update: async (data: any) => {
    console.log("更新数据：", data);
    return { code: 200, msg: "更新成功" };
  },
  delete: async (ids: any) => {
    console.log("删除ID：", ids);
    return { code: 200, msg: "删除成功" };
  },
};

// 权限配置
const permissions = {
  add: ["*:*:*"],
  edit: ["*:*:*"],
  delete: ["*:*:*"],
};

// 挂载时初始化
onMounted(() => {
  autoIntegrateOperations(pageTemplateRef, api, permissions);
  getData(api.list);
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
