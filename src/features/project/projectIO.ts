// 项目文件 (.ext) 读写，使用浏览器 File System Access API 并提供能力检测

const FILE_TYPES = [
  {
    description: 'Extension Project File',
    accept: { 'application/vnd.extendustry': ['.ext'] },
  },
] as const;

interface PickerWindow {
  showSaveFilePicker: (options: { suggestedName: string; types: readonly unknown[] }) => Promise<FileSystemFileHandle>;
  showOpenFilePicker: (options: { types: readonly unknown[]; multiple: boolean }) => Promise<FileSystemFileHandle[]>;
}

interface PermissionedFileHandle extends FileSystemFileHandle {
  requestPermission(descriptor: { mode: 'readwrite' }): Promise<'granted' | 'denied' | 'prompt'>;
}

const getPicker = () => window as Window & Partial<PickerWindow>;

export const isFilePickerSupported = (): boolean => {
  const picker = getPicker();
  return typeof picker.showOpenFilePicker === 'function' && typeof picker.showSaveFilePicker === 'function';
};

const pickSaveHandle = async (suggestedName: string): Promise<FileSystemFileHandle> => {
  const picker = getPicker();
  if (!picker.showSaveFilePicker) throw new Error('Save picker is not supported');
  return picker.showSaveFilePicker({
    suggestedName: `${suggestedName || 'MyExtension'}.ext`,
    types: FILE_TYPES,
  });
};

// 已有句柄优先复用，权限失效时重新弹窗
export const resolveSaveHandle = async (
  existingHandle: FileSystemFileHandle | null,
  suggestedName: string
): Promise<FileSystemFileHandle> => {
  if (existingHandle) {
    const permission = await (existingHandle as PermissionedFileHandle).requestPermission({ mode: 'readwrite' });
    if (permission === 'granted') return existingHandle;
  }
  return pickSaveHandle(suggestedName);
};

export const writeProjectFile = async (handle: FileSystemFileHandle, projectData: unknown): Promise<void> => {
  const writable = await handle.createWritable();
  await writable.write(JSON.stringify(projectData, null, 2));
  await writable.close();
};

export const pickOpenHandle = async (): Promise<FileSystemFileHandle> => {
  const picker = getPicker();
  if (!picker.showOpenFilePicker) throw new Error('Open picker is not supported');
  const [handle] = await picker.showOpenFilePicker({
    types: FILE_TYPES,
    multiple: false,
  });
  return handle;
};

export const readProjectFile = async (handle: FileSystemFileHandle): Promise<unknown> => {
  const file = await handle.getFile();
  const data: unknown = JSON.parse(await file.text());
  if (!data || typeof data !== 'object' || !Array.isArray((data as { blocks?: unknown }).blocks)) {
    throw new Error('Invalid project file');
  }
  return data;
};
