import type { Translator } from '../../shared/i18n/LanguageContext';
import { buildDefaultCode } from '../code/codeTemplate';
import { BLOCK_TYPE_LIST } from '../blocks/blockTypes';
import { DEFAULT_SETTINGS, type Block, type BlockElement, type BlockType, type ExtensionSettings } from './types';

export { DEFAULT_SETTINGS };

export const PROJECT_VERSION = '2.0';

export const createBlock = (t: Translator): Block => {
  const timestamp = Date.now();
  const block: Block = {
    id: timestamp.toString(),
    opcode: `my_custom_block_${timestamp}`,
    type: 'COMMAND',
    branchCount: 2,
    elements: [{ id: 1, type: 'label', text: t('designer.defaultBlockText') }],
    code: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  block.code = buildDefaultCode(block, t);
  return block;
};

export const validateExtensionId = (id: string): boolean => /^[a-zA-Z]+$/.test(id);

interface RawProject {
  extensionName?: unknown;
  extensionSettings?: unknown;
  blocks?: unknown;
}

// 将任意版本的 .ext 数据整理成当前结构
export const normalizeProject = (raw: unknown, t: Translator): { settings: ExtensionSettings; blocks: Block[] } => {
  const source = (raw && typeof raw === 'object' ? raw : {}) as RawProject;
  const rawSettings = (
    source.extensionSettings && typeof source.extensionSettings === 'object' ? source.extensionSettings : {}
  ) as Partial<ExtensionSettings>;

  const settings: ExtensionSettings = { ...DEFAULT_SETTINGS, ...rawSettings };
  if (!settings.extensionName && typeof source.extensionName === 'string') {
    settings.extensionName = source.extensionName;
  }

  const rawBlocks = Array.isArray(source.blocks) ? (source.blocks as Array<Record<string, unknown>>) : [];
  const blocks: Block[] = rawBlocks
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const legacyFunctions = Array.isArray(item.functions)
        ? (item.functions as Array<{ code?: string }>)
        : [];
      const code = typeof item.code === 'string' ? item.code : legacyFunctions[0]?.code || '';
      const type = BLOCK_TYPE_LIST.includes(item.type as BlockType) ? (item.type as BlockType) : 'COMMAND';

      const normalized: Block = {
        id: String(item.id ?? Date.now() + Math.random()),
        opcode: typeof item.opcode === 'string' ? item.opcode : 'custom_block',
        type,
        branchCount: Number(item.branchCount) || 2,
        elements: Array.isArray(item.elements) ? (item.elements as BlockElement[]) : [],
        code,
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
        updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : new Date().toISOString(),
      };

      if (!normalized.code) {
        normalized.code = buildDefaultCode(normalized, t);
      }
      return normalized;
    });

  if (blocks.length === 0) {
    blocks.push(createBlock(t));
  }

  return { settings, blocks };
};
