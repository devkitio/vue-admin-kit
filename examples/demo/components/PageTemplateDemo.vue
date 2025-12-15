<!--
 * @Date: 2025-11-07 09:39:39
 * @LastEditTime: 2025-11-26 11:20:00
 * @FilePath: /ruoyi/PageTemplate/examples/demo/components/PageTemplateDemo.vue
 * @Description: PageTemplate + Table 最新示例
-->
<template>
  <div class="demo-container">
    <section class="intro">
      <h2>PageTemplate 典型用法</h2>
      <el-alert title="示例说明" type="info" :closable="false" show-icon>
        <template #default>
          <div>
            展示新版 PageTemplate 的套件化能力：可配置搜索 / 表单 / 操作按钮 /
            弹窗。
          </div>
          <div>
            示例完全依赖 useState 提供的 pageData，与实际业务项目保持一致。
          </div>
        </template>
      </el-alert>
    </section>

    <PageTemplate
      ref="pageTemplateRef"
      @get-data-success="handleGetDataSuccess"
      @add="handleAdd"
      @edit="handleEdit"
      @detail="handleDetail"
      @delete="handleDelete"
      @submit-data-success="handleSubmitSuccess"
      @drawer-close="handleDrawerClose"
    >
      <template #header>
        <div class="toolbar" flex items-center gap-3>
          <el-menu
            :default-active="data.params.status"
            mode="horizontal"
            class="el-menu-demo"
            @select="handleStatusSelect"
          >
            <el-menu-item index="">全部</el-menu-item>
            <el-menu-item index="new">新线索</el-menu-item>
            <el-menu-item index="processing">跟进中</el-menu-item>
            <el-menu-item index="done">已成交</el-menu-item>
          </el-menu>

          <el-dropdown placement="bottom-start">
            <el-button type="primary" plain>
              批量操作
              <el-icon class="ml-1"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleBatchImport"
                  >批量导入客户</el-dropdown-item
                >
                <el-dropdown-item @click="handleDownloadTemplate"
                  >下载导入模板</el-dropdown-item
                >
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-button type="primary" @click="handleAddCustomer"
            >新增客户</el-button
          >
        </div>
      </template>

      <template #table>
        <Table />
      </template>

      <template #detail="{ detailData }">
        <el-descriptions
          v-if="detailData?.id"
          :column="2"
          border
          size="small"
          class="mt-2"
        >
          <el-descriptions-item label="客户名称">{{
            detailData.name
          }}</el-descriptions-item>
          <el-descriptions-item label="行业">{{
            detailData.industry
          }}</el-descriptions-item>
          <el-descriptions-item label="联系人">{{
            detailData.contacts
          }}</el-descriptions-item>
          <el-descriptions-item label="联系方式">{{
            detailData.phone
          }}</el-descriptions-item>
          <el-descriptions-item label="备注" :span="2">
            {{ detailData.remark || "—" }}
          </el-descriptions-item>
        </el-descriptions>
        <el-empty v-else description="暂无详情数据" />
      </template>
    </PageTemplate>

    <el-divider />

    <el-descriptions :column="1" title="最近操作" size="small">
      <el-descriptions-item>
        <template v-if="actionLogs.length">
          <div class="log-list">
            <div v-for="item in actionLogs" :key="item" class="log-item">
              {{ item }}
            </div>
          </div>
        </template>
        <span v-else>尚未操作，点击“新增”体验完整流程。</span>
      </el-descriptions-item>
    </el-descriptions>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useState } from "@/components/PageTemplate/hooks/useState";
import type { PageTemplateExposed } from "@/types";
import {
  api,
  searchConfig,
  formConfig,
  columnsConfig,
  permissions,
  records,
} from "./config";
import type { CustomerRecord } from "../mock";

const pageTemplateRef = ref<PageTemplateExposed>();
const actionLogs = ref<string[]>([]);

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
          pushAction(`准备跟进：${row.name}`);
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
});

onMounted(() => {
  autoIntegrateOperations(pageTemplateRef, api, permissions);
  getData(api.list);
});

function pushAction(message: string) {
  const ts = new Date().toLocaleTimeString();
  actionLogs.value.unshift(`${ts} ${message}`);
  if (actionLogs.value.length > 5) {
    actionLogs.value.splice(5);
  }
}

const handleGetDataSuccess = ({ res }: any) => {
  pushAction(`列表刷新，共 ${res.rows.length} 条数据`);
};

const handleAdd = () => {
  pushAction("打开新增抽屉");
};

const handleEdit = (row: any) => {
  pushAction(`编辑 ${row?.name ?? "未知客户"}`);
};

const handleDetail = (row: any) => {
  pushAction(`查看详情：${row?.name ?? "未知客户"}`);
};

const handleDelete = (ids: any[]) => {
  pushAction(`触发删除：${ids.length} 条数据`);
};

const handleSubmitSuccess = () => {
  ElMessage.success("操作成功，列表已刷新");
  pushAction("表单提交成功");
};

const handleDrawerClose = () => {
  pushAction("关闭表单抽屉");
};

const handleStatusSelect = async (status: string) => {
  data.params.status = status;
  await getData(api.list);
  pushAction(`筛选状态：${status || "全部"}`);
};

const handleBatchImport = async () => {
  const confirmed = await ElMessageBox.confirm("确认模拟批量导入？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  }).catch(() => false);
  if (!confirmed) return;
  ElMessage.success("批量导入完成（示例）");
  pushAction("批量导入完成");
  await getData(api.list);
};

const handleDownloadTemplate = () => {
  ElMessage.success("已下载导入模板（示例）");
  pushAction("下载导入模板");
};

const handleAddCustomer = () => {
  pageTemplateRef.value?.handleAdd({
    status: data.params.status || "new",
    name: `客户-${Date.now()}`,
  });
};

async function handleExport() {
  const rows = records.value as CustomerRecord[];
  const headers = [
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
  const content = [headers, ...csvRows]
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
  pushAction("导出列表 CSV");
}
</script>

<style scoped>
.demo-container {
  padding: 20px;
}

.intro {
  margin-bottom: 16px;
}

.toolbar {
  margin-bottom: 12px;
}

.log-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.log-item {
  font-size: 13px;
  color: #606266;
}
</style>
