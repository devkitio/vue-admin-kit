/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-10-30 09:29:48
 * @FilePath: /ruoyi-36000Mng/src/components/Table/types.ts
 * @Description: 表格类型定义
 */
import { VxeGridProps } from "vxe-table";
import {
  SearchConfigItem,
  FormConfigItem,
  type ColumnConfigItem,
} from "@/PageTemplate/types/index";
import { ConfigOptions } from "@/shared/hooks/usePage";

/**
 * 表格列（精简）
 * - field：列字段名（数据 key）
 * - title：列标题
 * - visible：是否可见
 * - slots：插槽配置（按名称映射渲染函数/插槽名）
 */
export interface TableColumn {
  field: string;
  title?: string;
  visible?: boolean;
  slots?: Record<string, any>;
}

/**
 * 操作按钮（基础）
 * - type：按钮类型
 * - title：按钮标题
 * - hasPermi：权限码（满足任一则可见）
 * - size：尺寸
 * - icon：图标
 * - disabled：禁用状态（支持函数）
 * - text/link：文本/链接样式
 * - onClick：点击回调
 * - show：是否显示（支持函数）
 * - fixed：固定位置（left/right）
 */
export interface OperateColumnBase {
  type?:
    | "default"
    | "primary"
    | "success"
    | "warning"
    | "danger"
    | "info"
    | ""
    | "text";
  title?: string;
  hasPermi?: string[];
  size?: "large" | "default" | "small";
  icon?: string;
  disabled?: boolean | (() => boolean);
  text?: boolean;
  link?: boolean;
  onClick?: (row: any) => void;
  show?: (pageData: pageDataType, row?: any) => boolean | boolean;
  fixed?: "left" | "right";
}

/**
 * 操作按钮（下拉分组）
 * - dropdown：标记下拉分组
 * - children：子按钮列表
 */
type OperateColumnDropdown = OperateColumnBase & {
  dropdown: true;
  children: OperateColumnBase[];
};

/** 操作按钮配置（基础/下拉分组） */
export type OperateColumn = OperateColumnBase | OperateColumnDropdown;

/**
 * 表格选项
 * - columns：列配置（与 vxe-grid 的 columns 对齐）
 * - operateColumns：行内操作列按钮
 * - tableOperationConfig：表头工具栏左侧按钮
 * - 允许附加自定义配置项
 */
export interface TableOptions {
  columns: VxeGridProps<TableColumn>;
  operateColumns?: OperateColumn[];
  tableOperationConfig?: OperateColumn[];
  [key: string]: any;
}

/**
 * vxe-grid 扩展类型
 * - tableOperationConfig：表头工具栏左侧按钮
 * - operateColumns：行内操作列按钮
 */
export interface VxeGridType extends VxeGridProps {
  tableOperationConfig?: OperateColumn[];
  operateColumns?: OperateColumn[];
}

/**
 * 页面级数据（共享）
 * - tableOptions：表格配置（含 vxe-grid 扩展）
 * - params：查询参数（含分页）
 *   - pageNum：当前页码
 *   - pageSize：每页条数
 * - total：总条数
 * - showSearch：是否显示搜索栏
 * - paginationConfig：分页组件配置（pageSizes/size）
 * - checkTableData：已选中的表格数据
 * - loading：表格加载状态
 * - api：API 配置（至少包含 list）
 * - searchConfig：搜索配置（数组或带选项对象）
 * - formConfig：表单配置（数组或带选项对象）
 * - columnsConfig：列配置（源配置）
 */
export interface pageDataType {
  tableOptions?: VxeGridType;
  params?: {
    pageNum: number;
    pageSize: number;
    [key: string]: any;
  };
  total?: number;
  showSearch?: boolean;
  paginationConfig?: {
    pageSizes: number[];
    size: "large" | "default" | "small";
  };
  checkTableData?: any[];
  loading?: boolean;
  api?: {
    list: (params: any) => Promise<any>;
    [key: string]: any;
  };
  searchConfig?:
    | SearchConfigItem[]
    | {
        config: SearchConfigItem[];
        options?: { labelWidth?: string | number };
      };
  formConfig?:
    | FormConfigItem[]
    | { config: FormConfigItem[]; options?: ConfigOptions };
  columnsConfig?: ColumnConfigItem[];
  [key: string]: any;
}
