<!--
 * @Date: 2025-11-07 09:39:39
 * @LastEditTime: 2025-11-24 14:17:51
 * @FilePath: /ruoyi/PageTemplate/examples/demo/components/PageTemplateDemo.vue
 * @Description: PageTemplate 基础示例
-->
<template>
  <div class="demo-container">
    <h2>PageTemplate 典型用法</h2>
    <el-alert
      title="示例说明"
      type="info"
      :closable="false"
      show-icon
      class="mb-4"
    >
      <template #default>
        <div>
          示例涵盖：可配置搜索/表单、自动增删改查、表格操作按钮、自定义详情内容。
        </div>
        <div>
          交互流程与 ruoyi-36000Mng 中 PageTemplate + Table 的用法保持一致。
        </div>
      </template>
    </el-alert>

    <PageTemplate
      ref="pageTemplateRef"
      @getDataSuccess="handleGetDataSuccess"
      @add="handleAdd"
      @edit="handleEdit"
      @detail="handleDetail"
      @delete="handleDelete"
      @submitDataSuccess="handleSubmitSuccess"
    >
      <template #table>
        <Table />
      </template>

      <template #detail="{ detailData }">
        <el-descriptions
          :column="2"
          border
          size="small"
          class="mt-2"
          v-if="detailData?.id"
        >
          <el-descriptions-item label="客户名称">
            {{ detailData.name }}
          </el-descriptions-item>
          <el-descriptions-item label="行业">
            {{ detailData.industry }}
          </el-descriptions-item>
          <el-descriptions-item label="联系人">
            {{ detailData.contacts }}
          </el-descriptions-item>
          <el-descriptions-item label="联系方式">
            {{ detailData.phone }}
          </el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">
            {{ detailData.remark || "—" }}
          </el-descriptions-item>
        </el-descriptions>
      </template>
    </PageTemplate>

    <el-divider />

    <el-descriptions :column="1" title="最近操作" size="small">
      <el-descriptions-item>
        <el-tag type="success">
          {{ latestAction }}
        </el-tag>
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import {
  useState,
  defineSearchConfig,
  defineFormConfig,
} from "@/PageTemplate/hooks/useState";
import type { PageTemplateExposed } from "@/PageTemplate/types/exposed";
import { createCustomerStore } from "./mock/useMockCustomerApi.ts";

const pageTemplateRef = ref<PageTemplateExposed>();
const latestAction = ref("尚未操作，点击“新增”试试吧～");

const { api } = createCustomerStore();

const { data, getData, autoIntegrateOperations } = useState({
  api,
  searchConfig: defineSearchConfig(
    [
      {
        prop: "name",
        label: "客户/公司",
        type: "input",
        placeholder: "输入客户名称",
      },
      {
        prop: "status",
        label: "跟进状态",
        type: "select",
        options: [
          { label: "全部", value: "" },
          { label: "新线索", value: "new" },
          { label: "跟进中", value: "processing" },
          { label: "已成交", value: "done" },
        ],
      },
      {
        prop: "level",
        label: "优先级",
        type: "select",
        options: [
          { label: "全部", value: "" },
          { label: "A级", value: "A" },
          { label: "B级", value: "B" },
          { label: "C级", value: "C" },
        ],
      },
    ],
    {
      gutter: 12,
      labelWidth: 90,
    }
  ),
  formConfig: defineFormConfig(
    [
      {
        prop: "name",
        label: "客户名称",
        type: "input",
        required: true,
        span: 12,
      },
      {
        prop: "company",
        label: "公司名称",
        type: "input",
        span: 12,
        required: true,
      },
      {
        prop: "industry",
        label: "行业",
        type: "select",
        options: [
          { label: "制造业", value: "制造业" },
          { label: "信息技术", value: "信息技术" },
          { label: "物流运输", value: "物流运输" },
          { label: "其他", value: "其他" },
        ],
        span: 12,
        required: true,
      },
      {
        prop: "status",
        label: "跟进状态",
        type: "select",
        options: [
          { label: "新线索", value: "new" },
          { label: "跟进中", value: "processing" },
          { label: "已成交", value: "done" },
        ],
        span: 12,
        required: true,
        defaultValue: "new",
      },
      {
        prop: "contacts",
        label: "联系人",
        type: "input",
        required: true,
        span: 12,
      },
      {
        prop: "phone",
        label: "联系电话",
        type: "input",
        required: true,
        span: 12,
        rules: [
          {
            pattern: /^1[3-9]\d{9}$/,
            message: "请输入 11 位手机号",
            trigger: "blur",
          },
        ],
      },
      {
        prop: "remark",
        label: "跟进备注",
        type: "textarea",
        span: 24,
      },
    ],
    {
      labelWidth: 110,
      drawerWidth: "580px",
    }
  ),
  columnsConfig: [
    { type: "checkbox", width: 48 },
    { field: "name", title: "客户名称", minWidth: 160 },
    { field: "company", title: "所属公司", minWidth: 160 },
    { field: "contacts", title: "联系人", width: 120 },
    { field: "phone", title: "联系电话", width: 150 },
    { field: "status", title: "状态", width: 110 },
    { field: "level", title: "优先级", width: 100 },
    { field: "updateTime", title: "最近更新时间", minWidth: 180 },
  ],
  tableOptions: {
    tableOperationConfig: [
      {
        title: "刷新",
        icon: "Refresh",
        fixed: "right",
        onClick: () => getData(api.list),
      },
      {
        title: "导出 Excel",
        icon: "Download",
        type: "primary",
        fixed: "right",
        onClick: () =>
          ElMessage.success("已模拟导出，实际项目中调用后端接口即可"),
      },
    ],
    operateColumns: [
      {
        title: "快速跟进",
        type: "primary",
        link: true,
        hasPermi: ["*:*:*"],
        onClick: (row: any) => {
          latestAction.value = `准备跟进：${row.name}`;
          pageTemplateRef.value?.handleEdit(row);
        },
      },
    ],
  },
  params: {
    pageNum: 1,
    pageSize: 5,
    name: "",
    status: "",
    level: "",
  },
});

const permissions = {
  add: ["system:customer:add"],
  edit: ["system:customer:edit"],
  delete: ["system:customer:remove"],
  detail: ["system:customer:detail"],
};

onMounted(() => {
  autoIntegrateOperations(pageTemplateRef, api, permissions);
  getData(api.list);
});

const handleGetDataSuccess = ({ res }: any) => {
  latestAction.value = `列表已刷新，共 ${res.rows.length} 条记录`;
};

const handleAdd = () => {
  latestAction.value = "打开新增抽屉";
};

const handleEdit = (row: any) => {
  latestAction.value = `正在编辑：${row?.name ?? "未知客户"}`;
};

const handleDetail = (row: any) => {
  latestAction.value = `查看详情：${row?.name ?? "未知客户"}`;
};

const handleDelete = (ids: any[]) => {
  latestAction.value = `触发删除：${ids.length} 条`;
};

const handleSubmitSuccess = () => {
  ElMessage.success("操作成功，列表已刷新");
  latestAction.value = "表单提交成功";
};
</script>

<style scoped>
.demo-container {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 16px;
}
</style>
