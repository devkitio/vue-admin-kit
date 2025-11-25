import { ref } from "vue";

export interface CustomerRecord {
  id: number;
  name: string;
  company: string;
  industry: string;
  contacts: string;
  phone: string;
  status: "new" | "processing" | "done";
  level: "A" | "B" | "C";
  updateTime: string;
  remark?: string;
}

export const BASE_CUSTOMERS: CustomerRecord[] = [
  {
    id: 1,
    name: "星辰服饰",
    company: "星辰服饰集团",
    industry: "制造业",
    contacts: "刘英",
    phone: "13800000001",
    status: "new",
    level: "A",
    updateTime: "2025-11-01 09:00:00",
    remark: "意向明确，希望三天内回访。",
  },
  {
    id: 2,
    name: "博越科技",
    company: "博越科技有限公司",
    industry: "信息技术",
    contacts: "王鹏",
    phone: "13800000002",
    status: "processing",
    level: "A",
    updateTime: "2025-11-03 14:20:00",
    remark: "已进入比价阶段，需要提供报价单。",
  },
  {
    id: 3,
    name: "恒基物业",
    company: "恒基物业服务股份",
    industry: "物业服务",
    contacts: "胡静",
    phone: "13800000003",
    status: "done",
    level: "B",
    updateTime: "2025-10-21 10:15:00",
    remark: "已成交，本季度维护即可。",
  },
  {
    id: 4,
    name: "启程教育",
    company: "启程教育集团",
    industry: "教育",
    contacts: "张伟",
    phone: "13800000004",
    status: "processing",
    level: "C",
    updateTime: "2025-11-05 08:30:00",
    remark: "关注综合解决方案，预算有限。",
  },
  {
    id: 5,
    name: "盛唐物流",
    company: "盛唐物流（中国）",
    industry: "物流运输",
    contacts: "赵雷",
    phone: "13800000005",
    status: "new",
    level: "B",
    updateTime: "2025-11-06 12:10:00",
    remark: "首次联系，需要准备公司资质包。",
  },
  {
    id: 6,
    name: "嘉禾传媒",
    company: "嘉禾文化传媒",
    industry: "传媒娱乐",
    contacts: "陈蓉",
    phone: "13800000006",
    status: "processing",
    level: "A",
    updateTime: "2025-11-04 18:00:00",
    remark: "对定制化功能感兴趣，预约下周演示。",
  },
  {
    id: 7,
    name: "驭风出行",
    company: "驭风出行科技",
    industry: "交通出行",
    contacts: "李强",
    phone: "13800000007",
    status: "done",
    level: "B",
    updateTime: "2025-10-30 16:45:00",
    remark: "旧客户续约，合同已签。",
  },
  {
    id: 8,
    name: "未来农服",
    company: "未来农业服务",
    industry: "农业",
    contacts: "周敏",
    phone: "13800000008",
    status: "new",
    level: "C",
    updateTime: "2025-11-02 09:40:00",
    remark: "需要线下拜访确认需求。",
  },
];

const delay = <T>(payload: T, ms = 420) =>
  new Promise<T>((resolve) => {
    setTimeout(() => resolve(payload), ms);
  });

const normalizeId = (value: CustomerRecord | number | string) => {
  if (typeof value === "object" && value !== null) {
    return value.id;
  }
  return Number(value);
};

export function createCustomerStore() {
  const records = ref<CustomerRecord[]>(
    BASE_CUSTOMERS.map((item) => ({ ...item }))
  );

  const filterList = (params: Record<string, any>) => {
    const { name, status, level } = params;
    return records.value.filter((item) => {
      const matchName = name
        ? item.name.includes(name) || item.company.includes(name)
        : true;
      const matchStatus = status ? item.status === status : true;
      const matchLevel = level ? item.level === level : true;
      return matchName && matchStatus && matchLevel;
    });
  };

  const list = async (params: Record<string, any>) => {
    const filtered = filterList(params);
    const pageNum = Number(params.pageNum) || 1;
    const pageSize = Number(params.pageSize) || 10;
    const start = (pageNum - 1) * pageSize;
    const rows = filtered.slice(start, start + pageSize);
    return delay({
      code: 200,
      rows,
      total: filtered.length,
    });
  };

  const detail = async (payload: CustomerRecord | number | string) => {
    const id = normalizeId(payload);
    const target = records.value.find((item) => item.id === id);
    if (!target) {
      return delay({ code: 404, msg: "未找到客户" });
    }
    return delay({ code: 200, data: { ...target } });
  };

  const add = async (payload: Partial<CustomerRecord>) => {
    const id = Date.now();
    records.value.unshift({
      id,
      name: payload.name || `客户-${id}`,
      company: payload.company || payload.name || `客户-${id}`,
      industry: payload.industry || "其他",
      contacts: payload.contacts || "待填写",
      phone: payload.phone || "13800000000",
      status: (payload.status as CustomerRecord["status"]) || "new",
      level: (payload.level as CustomerRecord["level"]) || "B",
      remark: payload.remark || "",
      updateTime: new Date().toISOString().replace("T", " ").slice(0, 19),
    });
    return delay({ code: 200, msg: "新增成功" });
  };

  const update = async (payload: Partial<CustomerRecord>) => {
    const id = normalizeId(payload.id!);
    const target = records.value.find((item) => item.id === id);
    if (!target) {
      return delay({ code: 404, msg: "客户不存在" });
    }
    Object.assign(target, payload, {
      updateTime: new Date().toISOString().replace("T", " ").slice(0, 19),
    });
    return delay({ code: 200, msg: "更新成功" });
  };

  const remove = async (payload: CustomerRecord[] | number[] | number) => {
    const idList = Array.isArray(payload)
      ? payload.map((item) => normalizeId(item as any))
      : [normalizeId(payload)];
    records.value = records.value.filter((item) => !idList.includes(item.id));
    return delay({ code: 200, msg: "删除成功" });
  };

  return {
    records,
    api: {
      list,
      detail,
      add,
      update,
      delete: remove,
    },
  };
}
