import { defineColumnsConfig } from "@/components/PageTemplate/hooks/useState";

export default defineColumnsConfig([
  { type: "checkbox", width: 48 },
  { field: "name", title: "客户名称", minWidth: 160 },
  { field: "company", title: "所属公司", minWidth: 160 },
  { field: "contacts", title: "联系人", width: 120 },
  { field: "phone", title: "联系电话", width: 150 },
  { field: "status", title: "状态", width: 110 },
  { field: "level", title: "优先级", width: 100 },
  { field: "updateTime", title: "最近更新时间", minWidth: 180 },
]);
