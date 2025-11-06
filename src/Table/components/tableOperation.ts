/*
 * @Date: 2025-10-23 13:25:30
 * @LastEditTime: 2025-11-06 16:45:00
 * @FilePath: /ruoyi-36000Mng/src/components/Table/components/tableOperation.ts
 * @Description: 按钮操作组件
 */
import { defineComponent, inject } from 'vue';
import { OperateColumn } from '../types';
import { createOperateButton } from '../hooks/useOperateButton';
import { checkPagePermi } from '@/shared/utils/permission';
import type { pageDataType } from '../types';

export default defineComponent({
  name: 'TableOperation',
  props: {
    tableOperationConfig: {
      type: Array as () => OperateColumn[],
      default: () => []
    },
    formItemSize: {
      type: String as () => 'small' | 'default' | 'large' | '',
      default: 'default'
    }
  },
  setup(props) {
    const pageData: pageDataType = inject('pageData');

    return () =>
      props.tableOperationConfig
        .filter((item) => checkPagePermi(item.hasPermi)) // 添加权限过滤
        .filter((item) => (item.show ? (typeof item.show === 'function' ? item.show(pageData) : item.show) : true)) // 添加显示过滤
        .map((item) => {
          return createOperateButton(item, item, item.onClick || (() => {}), props.formItemSize || 'default');
        });
  }
});
