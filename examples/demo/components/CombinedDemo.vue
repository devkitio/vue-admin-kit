<!--
 * @Date: 2025-11-24 14:03:18
 * @LastEditTime: 2025-11-24 14:17:09
 * @FilePath: /ruoyi/PageTemplate/examples/demo/components/CombinedDemo.vue
 * @Description: 组合使用示例（Table + 自定义内容 + 嵌套表单）
 -->
<template>
  <div class="demo-container">
    <h2>组合使用示例（Table + 自定义内容 + 嵌套表单）</h2>
    <el-alert
      title="场景说明"
      type="info"
      :closable="false"
      show-icon
      class="mb-3"
    >
      左侧是 PageTemplate + Table
      的常规列表，右侧根据列表数据动态生成卡片；点击卡片可直接调起另一个
      PageTemplate（隐藏实例）完成跟进登记。
    </el-alert>

    <div class="layout">
      <div class="table-area">
        <PageTemplate
          ref="combinedTemplateRef"
          @getDataSuccess="handleGetDataSuccess"
        >
          <template #table>
            <Table />
          </template>
        </PageTemplate>
      </div>

      <div class="card-area">
        <el-card v-for="item in cardList" :key="item.id" class="customer-card">
          <div class="card-title">
            <div>
              <div class="name">{{ item.name }}</div>
              <div class="company">{{ item.company }}</div>
            </div>
            <el-tag :type="statusTag[item.status]" size="small">
              {{ statusLabel[item.status] }}
            </el-tag>
          </div>
          <div class="card-meta">
            <div>行业：{{ item.industry }}</div>
            <div>联系人：{{ item.contacts }}</div>
            <div>最近更新：{{ item.updateTime }}</div>
          </div>
          <div class="card-actions">
            <el-button type="primary" link @click="openFollow(item)">
              记录跟进
            </el-button>
            <el-button type="default" link @click="viewDetail(item)">
              查看详情
            </el-button>
          </div>
        </el-card>

        <el-empty
          v-if="!cardList.length"
          description="暂无数据，点击左侧“新增”体验流程"
        />
      </div>
    </div>

    <!-- 隐藏实例，仅用于复用 PageTemplate 的 FormDialog -->
    <PageTemplate
      ref="followTemplateRef"
      provideName="followDrawer"
      :auto-integration="false"
      class="hidden-template"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from "vue";
import { ElMessage } from "element-plus";
import type { PageTemplateExposed } from "@/PageTemplate/types/exposed";
import {
  useState,
  defineSearchConfig,
  defineFormConfig,
} from "@/PageTemplate/hooks/useState";
import { createCustomerStore } from "./mock/useMockCustomerApi.ts";

const combinedTemplateRef = ref<PageTemplateExposed>();
const followTemplateRef = ref<PageTemplateExposed>();
const cardList = ref<any[]>([]);
const statusLabel: Record<string, string> = {
  new: "新线索",
  processing: "跟进中",
  done: "已成交",
};
const statusTag: Record<string, string> = {
  new: "warning",
  processing: "primary",
  done: "success",
};

const { api } = createCustomerStore();

const { data, getData, autoIntegrateOperations } = useState({
  api,
  searchConfig: defineSearchConfig(
    [
      { prop: "name", label: "客户名称", type: "input" },
      {
        prop: "status",
        label: "状态",
        type: "select",
        options: [
          { label: "全部", value: "" },
          { label: "新线索", value: "new" },
          { label: "跟进中", value: "processing" },
          { label: "已成交", value: "done" },
        ],
      },
    ],
    { labelWidth: 80 }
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
        label: "公司",
        type: "input",
        required: true,
        span: 12,
      },
      {
        prop: "industry",
        label: "行业",
        type: "input",
        span: 12,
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
      },
      {
        prop: "status",
        label: "状态",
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
        prop: "remark",
        label: "备注",
        type: "textarea",
        span: 24,
      },
    ],
    { labelWidth: 90, drawerWidth: "600px" }
  ),
  columnsConfig: [
    { type: "checkbox", width: 48 },
    { field: "name", title: "客户", minWidth: 140 },
    { field: "company", title: "公司", minWidth: 160 },
    { field: "contacts", title: "联系人", width: 110 },
    { field: "phone", title: "电话", width: 150 },
    { field: "status", title: "状态", width: 110 },
    { field: "updateTime", title: "最新跟进", minWidth: 180 },
  ],
  params: {
    pageNum: 1,
    pageSize: 4,
  },
});

const followApi = {
  add: async (payload: any) => {
    console.log("跟进记录：", payload);
    return { code: 200, msg: "记录成功" };
  },
};

const { autoIntegrateOperations: autoIntegrateFollow } = useState({
  provideName: "followDrawer",
  api: followApi,
  formConfig: defineFormConfig(
    [
      {
        prop: "name",
        label: "客户名称",
        type: "input",
        readonly: true,
        span: 24,
      },
      {
        prop: "contacts",
        label: "联系人",
        type: "input",
        span: 24,
      },
      {
        prop: "remark",
        label: "跟进内容",
        type: "textarea",
        required: true,
        span: 24,
      },
    ],
    { labelWidth: 90, drawerWidth: "420px" }
  ),
});

const permissions = {
  add: ["system:customer:add"],
  edit: ["system:customer:edit"],
  delete: ["system:customer:remove"],
  detail: ["system:customer:detail"],
};

onMounted(() => {
  autoIntegrateOperations(combinedTemplateRef, api, permissions);
  autoIntegrateFollow(followTemplateRef, followApi, { add: ["*:*:*"] });
  getData(api.list);
});

const handleGetDataSuccess = ({ res }: any) => {
  cardList.value = res.rows;
};

const openFollow = (row: any) => {
  nextTick(() => {
    followTemplateRef.value?.handleAdd({
      name: row.name,
      contacts: row.contacts,
      remark: `来自卡片：${row.company}`,
    });
  });
};

const viewDetail = (row: any) => {
  combinedTemplateRef.value?.handleDetail(row);
};
</script>

<style scoped>
.demo-container {
  padding: 20px;
}

.layout {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.table-area {
  flex: 2;
}

.card-area {
  flex: 1;
  max-height: 640px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.customer-card {
  border-radius: 8px;
}

.card-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.name {
  font-size: 16px;
  font-weight: 600;
}

.company {
  font-size: 13px;
  color: #909399;
}

.card-meta {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
}

.card-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
  gap: 8px;
}

.hidden-template {
  display: none;
}

.mb-3 {
  margin-bottom: 12px;
}
</style>
