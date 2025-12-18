import { describe, it, expect } from 'vitest';
import { useDialogState } from '../../src/components/PageTemplate/hooks/useDialogState';

describe('useDialogState', () => {
  it('should initialize with default values', () => {
    const state = useDialogState();
    expect(state.detailVisible.value).toBe(false);
    expect(state.formVisible.value).toBe(false);
    expect(state.dialogLoading.value).toBe(false);
    expect(state.isEdit.value).toBe(false);
    expect(state.detailData.value).toEqual({});
    expect(state.formData.value).toEqual({});
  });

  it('should open detail dialog correctly', () => {
    const state = useDialogState();
    state.openDetail();
    expect(state.detailVisible.value).toBe(true);
    expect(state.dialogLoading.value).toBe(true);
    expect(state.detailData.value).toEqual({});
  });

  it('should reset detail state correctly', () => {
    const state = useDialogState();
    state.openDetail();
    state.detailData.value = { id: 1 };
    state.resetDetailState();
    
    expect(state.detailVisible.value).toBe(false);
    expect(state.dialogLoading.value).toBe(false);
    expect(state.detailData.value).toEqual({});
  });

  it('should open form for add (isEdit=false)', () => {
    const state = useDialogState();
    state.openForm('Add User', false);
    
    expect(state.formVisible.value).toBe(true);
    expect(state.formTitle.value).toBe('Add User');
    expect(state.isEdit.value).toBe(false);
    // Add mode typically doesn't trigger loading immediately unless explicit logic does so
    expect(state.dialogLoading.value).toBe(false); 
  });

  it('should open form for edit (isEdit=true)', () => {
    const state = useDialogState();
    state.openForm('Edit User', true);
    
    expect(state.formVisible.value).toBe(true);
    expect(state.formTitle.value).toBe('Edit User');
    expect(state.isEdit.value).toBe(true);
    expect(state.dialogLoading.value).toBe(true);
  });

  it('should reset form state correctly', () => {
    const state = useDialogState();
    state.openForm('Edit', true);
    state.formData.value = { name: 'test' };
    state.submitLoading.value = true;

    state.resetFormState();

    expect(state.formVisible.value).toBe(false);
    expect(state.formData.value).toEqual({});
    expect(state.submitLoading.value).toBe(false);
    expect(state.isEdit.value).toBe(false);
  });
});
