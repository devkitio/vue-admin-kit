/**
 * @file CRUD 操作 Hook
 * @description 提供增删改查的统一操作逻辑
 * @module PageTemplate/hooks/useCrudOperations
 */
import { unref, type Ref } from "vue";
import { ElMessage } from "element-plus";
import { rewriteEditTitle } from "../utils/rewriteEditTitle";
import { applyDefaultValues } from "../utils/applyDefaultValues";
import { checkRes } from "@/shared/utils/checkRes";
import { formatterRes } from "@/shared/utils/formatterRes";
import type { pageDataType } from "@/types";
import { useDialogState } from "./useDialogState";

/**
 * CRUD 操作 Hook
 *
 * @description 提供 PageTemplate 组件的增删改查操作逻辑，包括：
 * - 详情查看：打开详情弹窗，自动调用 detail API
 * - 新增：打开表单弹窗，应用默认值
 * - 编辑：拉取详情数据并填充表单
 * - 删除：支持单条和批量删除
 * - 表单提交：统一的提交处理和数据刷新
 *
 * @param pageData - 页面数据对象，包含 API 配置和数据操作方法
 * @param emit - 组件事件发射函数
 * @param options - 配置选项
 * @param options.autoIntegration - 是否自动集成（自动调用 API 和刷新数据）
 * @param options.formOptions - 表单配置选项
 * @param options.actualFormConfig - 实际表单配置
 * @param options.searchDataSuccess - 数据查询成功回调
 * @returns 返回 CRUD 操作相关的状态和方法
 */
export function useCrudOperations(
  pageData: pageDataType,
  emit: (event: string, ...args: any[]) => void,
  options: {
    autoIntegration: boolean | Ref<boolean>;
    formOptions: any;
    actualFormConfig: any;
    searchDataSuccess: (res: any) => void;
  }
) {
  // 使用 useDialogState 管理 UI 状态
  const {
    detailVisible,
    formVisible,
    dialogLoading,
    submitLoading,
    formTitle,
    isEdit,
    detailData,
    formData,
    resetDetailState,
    openDetail,
    openForm,
  } = useDialogState();

  /**
   * 详情：打开详情弹窗，失败回退显示行数据
   * 默认调用 api 里面的 detail 方法
   * @param row 行数据 或 主键ID
   */
  async function handleDetail(row: any) {
    try {
      emit("detail", row);
      openDetail();

      if (pageData?.api?.detail) {
        const res = await pageData.api.detail(row.id || row);
        if (checkRes(res, { logger: console })) {
          detailData.value = formatterRes(res) || row;
        } else {
          detailData.value = row;
        }
      } else {
        detailData.value = { ...row };
      }
    } catch (error) {
      console.error("获取详情失败:", error);
      ElMessage.error("获取详情失败");
      detailData.value = { ...row }; // 失败时至少显示基础数据
    } finally {
      dialogLoading.value = false;
    }
  }

  /**
   * 新增：打开表单抽屉并应用默认值
   * 默认调用 api 里面的 add 方法
   * @param data 会加入到表单数据中的初始数据
   * @param row 可选的行数据，用于动态标题等场景
   */
  function handleAdd(data = {}, row?: any) {
    const title = rewriteEditTitle(options.formOptions.value.addTitle, row) || "新增";
    openForm(title, false);
    
    formData.value = {}; // 清空之前的表单数据
    
    // 添加默认值
    applyDefaultValues(
      formData.value,
      options.actualFormConfig.value as any,
      pageData
    );
    formData.value = { ...formData.value, ...data }; // 合并传入的数据
    emit("add", formData.value);
  }

  /**
   * 编辑：拉取详情并填充表单
   * 默认调用 api 里面的 detail 方法
   * @param row 行数据 或 主键ID
   * @param params 可选的额外参数对象，会覆盖从接口获取的数据
   */
  async function handleEdit(row: any, params = {}) {
    try {
      const title = rewriteEditTitle(options.formOptions.value.editTitle, row) || "编辑";
      openForm(title, true);

      if (pageData?.api?.detail) {
        const hasParams =
          params &&
          typeof params === "object" &&
          Object.keys(params).length > 0;
        const detailParams = hasParams ? params : row.id || row;
        const res = await pageData.api.detail(detailParams);
        if (checkRes(res, { logger: console })) {
          const data = formatterRes(res) || row;
          formData.value = { ...data, ...params };
        } else {
          formData.value = row;
        }
      } else {
        formData.value = { ...row };
      }

      // 添加默认值
      applyDefaultValues(
        formData.value,
        options.actualFormConfig.value as any,
        pageData
      );

      emit("edit", formData.value);
    } catch (error) {
      console.error("获取编辑数据失败:", error);
      ElMessage.error("获取编辑数据失败");
      formData.value = { ...row }; // 失败时至少显示基础数据
    } finally {
      dialogLoading.value = false;
    }
  }

  // 提交表单
  async function handleSubmit(
    data: any,
    edit: boolean,
    callback?: (error?: Error) => void
  ) {
    submitLoading.value = true;
    try {
      // 等待父组件的验证完成
      let validationPassed = false;

      await new Promise<void>((resolve, reject) => {
        const submitCallback = (error?: Error) => {
          if (error) {
            reject(error);
          } else {
            validationPassed = true;
            resolve();
          }
          // 同时调用从FormDialog传递过来的回调
          callback?.(error);
        };
        emit("submit", data, edit, submitCallback);
      });

      const shouldIntegrate = unref(options.autoIntegration);

      // 只有在验证通过时才刷新数据
      if (
        validationPassed &&
        shouldIntegrate &&
        pageData?.api?.list &&
        pageData?.getData
      ) {
        pageData.getData(pageData.api.list, options.searchDataSuccess);
      }
    } catch (error) {
      console.error("提交失败:", error);
    } finally {
      submitLoading.value = false;
    }
  }

  /**
   * 删除：支持单条与批量删除并自动刷新
   * 默认调用 api 里面的 delete 方法
   * @param ids 主键ID数组
   */
  async function handleDelete(ids: any[]) {
    try {
      emit("delete", ids);

      const shouldIntegrate = unref(options.autoIntegration);

      if (shouldIntegrate && pageData?.api?.delete && pageData?.api?.list) {
        if (ids.length === 1 && typeof ids[0] === "object" && ids[0].id) {
          await pageData.delData(
            pageData.api.delete,
            pageData.api.list,
            ids[0],
            "id"
          );
        } else {
          await pageData.delData(
            pageData.api.delete,
            pageData.api.list,
            undefined,
            "id"
          );
        }
      }
    } catch (error) {
      console.error("删除失败:", error);
    }
  }

  // 关闭详情弹窗
  function handleDetailClose() {
    resetDetailState();
  }

  return {
    detailVisible,
    dialogLoading,
    formVisible,
    formTitle,
    detailData,
    formData,
    submitLoading,
    isEdit,
    handleDetail,
    handleAdd,
    handleEdit,
    handleSubmit,
    handleDelete,
    handleDetailClose,
  };
}
