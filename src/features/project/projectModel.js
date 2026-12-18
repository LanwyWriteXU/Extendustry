import { buildDefaultCode } from '../code/codeTemplate';

export const DEFAULT_SETTINGS = {
  extensionName: 'My Extension',
  extensionId: 'myExtension',
  author: 'Extendustry',
  license: 'MIT',
  description: '',
  color1: '#66CCFF',
  extensionIcon: '',
  blockIcon: '',
};

export const PROJECT_VERSION = '2.0';

export const createBlock = (t) => {
  const timestamp = Date.now();
  const block = {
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

export const validateExtensionId = (id) => /^[a-zA-Z]+$/.test(id);

// 将任意版本的 .ext 数据整理成当前结构
export const normalizeProject = (raw, t) => {
  const source = raw && typeof raw === 'object' ? raw : {};
  const settings = { ...DEFAULT_SETTINGS, ...(source.extensionSettings || {}) };

  if (!settings.extensionName && source.extensionName) {
    settings.extensionName = source.extensionName;
  }

  const blocks = Array.isArray(source.blocks)
    ? source.blocks
        .filter((block) => block && typeof block === 'object')
        .map((block) => {
          const code = typeof block.code === 'string'
            ? block.code
            : block.functions?.[0]?.code || '';

          const normalized = {
            id: String(block.id || Date.now() + Math.random()),
            opcode: block.opcode || 'custom_block',
            type: block.type || 'COMMAND',
            branchCount: Number(block.branchCount) || 2,
            elements: Array.isArray(block.elements) ? block.elements : [],
            code,
            createdAt: block.createdAt || new Date().toISOString(),
            updatedAt: block.updatedAt || new Date().toISOString(),
          };

          if (!normalized.code) {
            normalized.code = buildDefaultCode(normalized, t);
          }
          return normalized;
        })
    : [];

  if (blocks.length === 0) {
    blocks.push(createBlock(t));
  }

  return { settings, blocks };
};
