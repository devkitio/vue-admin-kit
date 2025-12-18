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
      // 触发详情事件
      emit("detail", row);
      // 打开详情弹窗
      openDetail();

      // 有 detail API 则调用
      if (pageData?.api?.detail) {
        const res = await pageData.api.detail(row.id || row);
        // 校验响应并填充数据
        if (checkRes(res, { logger: console })) {
          detailData.value = formatterRes(res) || row;
        } else {
          // 响应失败则使用行数据
          detailData.value = row;
        }
      } else {
        // 无 API 则直接使用行数据
        detailData.value = { ...row };
      }
    } catch (error) {
      console.error("获取详情失败:", error);
      ElMessage.error("获取详情失败");
      // 异常时回退显示行数据
      detailData.value = { ...row };
    } finally {
      // 关闭加载状态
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
    // 解析动态标题
    const title =
      rewriteEditTitle(options.formOptions.value.addTitle, row) || "新增";
    // 打开表单弹窗（非编辑模式）
    openForm(title, false);

    // 清空之前的表单数据
    formData.value = {};

    // 应用表单配置中的默认值
    applyDefaultValues(
      formData.value,
      options.actualFormConfig.value as any,
      pageData
    );
    // 合并传入的初始数据
    formData.value = { ...formData.value, ...data };
    // 触发新增事件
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
      // 解析动态标题
      const title =
        rewriteEditTitle(options.formOptions.value.editTitle, row) || "编辑";
      // 打开表单弹窗（编辑模式）
      openForm(title, true);

      // 有 detail API 则调用获取最新数据
      if (pageData?.api?.detail) {
        // 判断是否有额外参数
        const hasParams =
          params &&
          typeof params === "object" &&
          Object.keys(params).length > 0;
        // 构建请求参数
        const detailParams = hasParams ? params : row.id || row;
        const res = await pageData.api.detail(detailParams);
        // 校验响应并填充表单
        if (checkRes(res, { logger: console })) {
          const data = formatterRes(res) || row;
          // 合并额外参数
          formData.value = { ...data, ...params };
        } else {
          formData.value = row;
        }
      } else {
        // 无 API 则直接使用行数据
        formData.value = { ...row };
      }

      // 应用表单配置中的默认值
      applyDefaultValues(
        formData.value,
        options.actualFormConfig.value as any,
        pageData
      );

      // 触发编辑事件
      emit("edit", formData.value);
    } catch (error) {
      console.error("获取编辑数据失败:", error);
      ElMessage.error("获取编辑数据失败");
      // 异常时回退显示行数据
      formData.value = { ...row };
    } finally {
      // 关闭加载状态
      dialogLoading.value = false;
    }
  }

  // 提交表单
  async function handleSubmit(
    data: any,
    edit: boolean,
    callback?: (error?: Error) => void
  ) {
    // 开启提交加载状态
    submitLoading.value = true;
    try {
      // 验证状态标记
      let validationPassed = false;

      // 等待父组件验证完成
      await new Promise<void>((resolve, reject) => {
        const submitCallback = (error?: Error) => {
          if (error) {
            // 验证失败
            reject(error);
          } else {
            // 验证通过
            validationPassed = true;
            resolve();
          }
          // 调用 FormDialog 传递的回调
          callback?.(error);
        };
        // 触发提交事件
        emit("submit", data, edit, submitCallback);
      });

      // 检查是否自动集成
      const shouldIntegrate = unref(options.autoIntegration);

      // 验证通过且开启自动集成时刷新列表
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
      // 关闭提交加载状态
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
      // 触发删除事件
      emit("delete", ids);

      // 检查是否自动集成
      const shouldIntegrate = unref(options.autoIntegration);

      // 自动集成模式下执行删除
      if (shouldIntegrate && pageData?.api?.delete && pageData?.api?.list) {
        // 单条删除（传入行对象）
        if (ids.length === 1 && typeof ids[0] === "object" && ids[0].id) {
          await pageData.delData(
            pageData.api.delete,
            pageData.api.list,
            ids[0],
            "id"
          );
        } else {
          // 批量删除（使用 checkTableData）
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
