// 选取excel文件
export async function handleFileChangeExcel(): Promise<File | null> {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

  const filePromise: Promise<File | null> = new Promise((resolve) => {
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        resolve(file);
      } else {
        resolve(null);
      }
    };
    input.oncancel = () => {
      resolve(null);
    };
  });

  input.click();

  try {
    const file = await filePromise;
    return file;
  } finally {
    input.remove();
  }
}
