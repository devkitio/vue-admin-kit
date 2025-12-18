import { ref } from "vue";

export function useDialogState() {
  const detailVisible = ref(false);
  const formVisible = ref(false);
  const dialogLoading = ref(false);
  const submitLoading = ref(false);
  const formTitle = ref("");
  const isEdit = ref(false);
  
  // 使用泛型来提供更好的类型支持，默认为 Record<string, any>
  const detailData = ref<Record<string, any>>({});
  const formData = ref<Record<string, any>>({});

  function resetDetailState() {
    detailData.value = {};
    detailVisible.value = false;
    dialogLoading.value = false;
  }

  function resetFormState() {
    formData.value = {};
    formVisible.value = false;
    submitLoading.value = false;
    isEdit.value = false;
  }

  function openDetail() {
    detailVisible.value = true;
    dialogLoading.value = true;
    detailData.value = {};
  }

  function openForm(title: string, editMode: boolean) {
    formTitle.value = title;
    isEdit.value = editMode;
    formVisible.value = true;
    if (editMode) {
      dialogLoading.value = true;
    }
  }

  return {
    detailVisible,
    formVisible,
    dialogLoading,
    submitLoading,
    formTitle,
    isEdit,
    detailData,
    formData,
    resetDetailState,
    resetFormState,
    openDetail,
    openForm
  };
}
