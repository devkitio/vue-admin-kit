import { defineFormConfig } from "@/components/PageTemplate/hooks/useState";

const formConfig = defineFormConfig(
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
);

export default formConfig;
