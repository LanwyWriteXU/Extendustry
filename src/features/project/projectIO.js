// 项目文件 (.ext) 读写，使用浏览器 File System Access API

const FILE_TYPES = [
  {
    description: 'Extension Project File',
    accept: { 'application/vnd.extendustry': ['.ext'] },
  },
];

const pickSaveHandle = (suggestedName) =>
  window.showSaveFilePicker({
    suggestedName: `${suggestedName || 'MyExtension'}.ext`,
    types: FILE_TYPES,
  });

// 已有句柄优先复用，权限失效时重新弹窗
export const resolveSaveHandle = async (existingHandle, suggestedName) => {
  if (existingHandle) {
    const permission = await existingHandle.requestPermission({ mode: 'readwrite' });
    if (permission === 'granted') return existingHandle;
  }
  return pickSaveHandle(suggestedName);
};

export const writeProjectFile = async (handle, projectData) => {
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(projectData, null, 2));
  await writable.close();
};

export const pickOpenHandle = async () => {
  const [handle] = await window.showOpenFilePicker({ types: FILE_TYPES, multiple: false });
  return handle;
};

export const readProjectFile = async (handle) => {
  const file = await handle.getFile();
  const data = JSON.parse(await file.text());
  if (!Array.isArray(data.blocks)) {
    throw new Error('Invalid project file');
  }
  return data;
};

export const isFilePickerSupported = () =>
  typeof window !== 'undefined' && typeof window.showOpenFilePicker === 'function' && typeof window.showSaveFilePicker === 'function';
