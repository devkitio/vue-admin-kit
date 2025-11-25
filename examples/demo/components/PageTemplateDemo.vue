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
      :loading="pageData.loading"
      :table-data="pageData.tableOptions?.data"
      @get-data-success="handleGetDataSuccess"
      @add="handleAdd"
      @edit="handleEdit"
      @detail="handleDetail"
      @delete="handleDelete"
      @submit-data-success="handleSubmitSuccess"
    >
      <template #table>
        <Table
          :loading="pageData.tableOptions?.loading"
          :data="pageData.tableOptions?.data"
          :form-item-size="pageData.tableOptions?.size"
        />
      </template>

      <template #header>
        <div class="toolbar" flex items-center gap-3>
          <el-menu
            :default-active="pageData.params.status"
            mode="horizontal"
            class="el-menu-demo"
            @select="handleStatusSelect"
          >
            <el-menu-item index=""> 全部 </el-menu-item>
            <el-menu-item index="new"> 新线索 </el-menu-item>
            <el-menu-item index="processing"> 跟进中 </el-menu-item>
            <el-menu-item index="done"> 已成交 </el-menu-item>
          </el-menu>

          <el-dropdown placement="bottom-start">
            <el-button type="primary" plain>
              批量操作
              <el-icon class="ml-1"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleBatchImport">
                  批量导入客户
                </el-dropdown-item>
                <el-dropdown-item @click="handleDownloadTemplate">
                  下载导入模板
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-button type="primary" @click="handleAddCustomer">
            新增客户
          </el-button>
        </div>
      </template>

      <template #detail="{ detailData }">
        <el-descriptions
          v-if="detailData?.id"
          :column="2"
          border
          size="small"
          class="mt-2"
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
import { computed, ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useState } from "@/PageTemplate/hooks/useState";
import type { PageTemplateExposed } from "@/PageTemplate/types/exposed";
import {
  api,
  searchConfig,
  formConfig,
  columnsConfig,
  permissions,
  records,
} from "./config/index";
import type { CustomerRecord } from "../mock";

const pageTemplateRef = ref<PageTemplateExposed>();
const latestAction = ref("尚未操作，点击“新增”试试吧～");
const pageData = computed(() => data);

const { data, getData, autoIntegrateOperations } = useState({
  api,
  searchConfig,
  formConfig,
  columnsConfig,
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
        onClick: handleExport,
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
  logger: {
    info: (message: string, payload?: unknown) =>
      console.info("[PageTemplateDemo]", message, payload ?? ""),
    warn: (message: string, payload?: unknown) =>
      console.warn("[PageTemplateDemo]", message, payload ?? ""),
    error: (message: string, payload?: unknown) =>
      console.error("[PageTemplateDemo]", message, payload ?? ""),
  },
  requestHandlers: {
    onError: ({ action, message }) => {
      console.warn(`[PageTemplateDemo] ${action} failed`, message ?? "");
    },
    onSuccess: ({ action }) => {
      if (action !== "list") {
        console.info(`[PageTemplateDemo] ${action} success`);
      }
    },
  },
});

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

const handleStatusSelect = async (status: string) => {
  data.params.status = status;
  await getData(api.list);
  latestAction.value = `筛选状态：${status || "全部"}`;
};

const handleBatchImport = async () => {
  const confirm = await ElMessageBox.confirm("确认模拟执行批量导入？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).catch(() => false);
  if (!confirm) return;
  ElMessage.success("批量导入完成（示例）");
  await getData(api.list);
};

const handleDownloadTemplate = () => {
  ElMessage.success("已下载导入模板（示例）");
};

const handleAddCustomer = () => {
  pageTemplateRef.value?.handleAdd({
    status: data.params.status || "new",
    name: `客户-${Date.now()}`,
  });
};

async function handleExport() {
  const rows = records.value as CustomerRecord[];

  const csvHeaders = [
    "客户名称",
    "公司名称",
    "行业",
    "联系人",
    "联系电话",
    "状态",
    "优先级",
    "更新时间",
    "备注",
  ];
  const csvRows = rows.map((item) => [
    item.name,
    item.company,
    item.industry,
    item.contacts,
    item.phone,
    item.status,
    item.level,
    item.updateTime,
    item.remark ?? "",
  ]);

  const content = [csvHeaders, ...csvRows]
    .map((cols) =>
      cols.map((col) => `"${String(col).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");

  const blob = new Blob(["\ufeff" + content], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `客户列表_${Date.now()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  ElMessage.success("导出成功（示例数据）");
}
</script>

<style scoped>
.demo-container {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 16px;
}
</style>
