import { defineSearchConfig } from "@/components/PageTemplate/hooks/useState";

const searchConfig = defineSearchConfig(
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
);

export default searchConfig;
