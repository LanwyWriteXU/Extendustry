import { useMemo, useReducer, useRef } from 'react';
import { useLanguage } from '../../shared/i18n/LanguageContext';
import { useFeedback } from '../../shared/feedback/FeedbackProvider';
import { createElement, nextElementId } from '../blocks/blockFactory';
import { downloadExtension } from '../code/generateExtension';
import { DEFAULT_SETTINGS, PROJECT_VERSION, createBlock, normalizeProject } from './projectModel';
import { createInitialState, projectReducer, snapshotOf } from './projectReducer';
import {
  isFilePickerSupported,
  pickOpenHandle,
  readProjectFile,
  resolveSaveHandle,
  writeProjectFile,
} from './projectIO';
import type { Block, ElementPatch, ElementType, ExtensionSettings, ProjectFile } from './types';

// 项目状态与全部操作的统一入口
export const useProject = () => {
  const { t } = useLanguage();
  const { notifySuccess, notifyError, confirm } = useFeedback();
  const [state, dispatch] = useReducer(projectReducer, t, createInitialState);

  const currentBlock = state.blocks.find((block) => block.id === state.currentBlockId) || state.blocks[0];
  const dirty = useMemo(
    () => snapshotOf(state.settings, state.blocks) !== state.savedSnapshot,
    [state]
  );

  const fileHandleRef = useRef<FileSystemFileHandle | null>(null);

  const confirmDiscard = async (): Promise<boolean> => {
    if (!dirty) return true;
    return confirm(t('messages.unsavedTitle'), t('messages.unsavedConfirm'));
  };

  const updateSettings = (patch: Partial<ExtensionSettings>) => dispatch({ type: 'settings/update', patch });

  // 积木操作
  const addBlock = () => dispatch({ type: 'block/add', block: createBlock(t) });
  const selectBlock = (id: string) => dispatch({ type: 'block/select', id });
  const updateBlock = (patch: Partial<Block>) => dispatch({ type: 'block/update', patch });
  const deleteBlock = (id: string) => dispatch({ type: 'block/delete', id });
  const moveBlock = (id: string, offset: number) => dispatch({ type: 'block/move', id, offset });
  const updateCode = (code: string) => dispatch({ type: 'block/update', patch: { code } });

  // 元素操作
  const addElement = (type: ElementType) => {
    const id = nextElementId(currentBlock.elements);
    dispatch({ type: 'element/add', element: createElement(type, id, t) });
  };
  const updateElement = (index: number, patch: ElementPatch) =>
    dispatch({ type: 'element/update', index, patch });
  const moveElement = (from: number, to: number) => dispatch({ type: 'element/move', from, to });
  const removeElement = (index: number) => dispatch({ type: 'element/remove', index });
  const resetElements = (label: string) => dispatch({ type: 'element/reset', label });

  // 项目操作
  const newProject = async () => {
    if (!(await confirmDiscard())) return;
    fileHandleRef.current = null;
    const block = createBlock(t);
    dispatch({ type: 'project/load', settings: { ...DEFAULT_SETTINGS }, blocks: [block] });
    notifySuccess(t('messages.projectNew'));
  };

  const openProject = async () => {
    if (!(await confirmDiscard())) return;
    if (!isFilePickerSupported()) {
      notifyError(t('messages.fileApiUnsupported'));
      return;
    }

    try {
      const handle = await pickOpenHandle();
      const data = await readProjectFile(handle);
      const project = normalizeProject(data, t);
      fileHandleRef.current = handle;
      dispatch({ type: 'project/load', settings: project.settings, blocks: project.blocks });
      notifySuccess(t('messages.projectLoaded'));
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Failed to open project:', error);
        notifyError(`${t('messages.openFailed')}: ${error.message}`);
      }
    }
  };

  const saveProject = async (forceSaveAs = false) => {
    if (!isFilePickerSupported()) {
      notifyError(t('messages.fileApiUnsupported'));
      return;
    }

    const { settings, blocks } = state;

    try {
      const handle = await resolveSaveHandle(forceSaveAs ? null : fileHandleRef.current, settings.extensionName);
      const projectData: ProjectFile = {
        version: PROJECT_VERSION,
        extensionName: settings.extensionName,
        extensionSettings: settings,
        blocks,
        savedAt: new Date().toISOString(),
      };

      await writeProjectFile(handle, projectData);
      fileHandleRef.current = handle;
      dispatch({ type: 'project/saved', snapshot: snapshotOf(settings, blocks) });
      notifySuccess(t('messages.projectSaved'));
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Failed to save project:', error);
        notifyError(`${t('messages.saveFailed')}: ${error.message}`);
      }
    }
  };

  const exportProject = () => {
    const success = downloadExtension(state.settings, state.blocks);
    if (success) {
      notifySuccess(t('messages.extensionExported'));
    } else {
      notifyError(t('messages.exportFailed'));
    }
  };

  return {
    settings: state.settings,
    blocks: state.blocks,
    currentBlock,
    dirty,
    actions: {
      updateSettings,
      addBlock,
      selectBlock,
      updateBlock,
      deleteBlock,
      moveBlock,
      updateCode,
      addElement,
      updateElement,
      moveElement,
      removeElement,
      resetElements,
      newProject,
      openProject,
      saveProject,
      exportProject,
    },
  };
};
