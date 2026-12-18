import type { BlockType, ElementType } from '../project/types';

// 积木类型元数据：Blockly 连接属性与 Scratch 导出类型
export interface BlockTypeMeta {
  previous?: boolean;
  next?: boolean;
  output?: string;
  scratchType: string;
}

export const BLOCK_TYPES: Record<BlockType, BlockTypeMeta> = {
  COMMAND: { previous: true, next: true, scratchType: 'Scratch.BlockType.COMMAND' },
  REPORTER: { output: 'Any', scratchType: 'Scratch.BlockType.REPORTER' },
  BOOLEAN: { output: 'Boolean', scratchType: 'Scratch.BlockType.BOOLEAN' },
  EVENT: { next: true, scratchType: 'Scratch.BlockType.HAT' },
  HAT: { next: true, scratchType: 'Scratch.BlockType.HAT' },
  LOOP: { previous: true, scratchType: 'Scratch.BlockType.LOOP' },
  CONDITIONAL: { previous: true, next: true, scratchType: 'Scratch.BlockType.CONDITIONAL' },
};

export const BLOCK_TYPE_LIST: BlockType[] = [
  'COMMAND',
  'REPORTER',
  'BOOLEAN',
  'EVENT',
  'HAT',
  'LOOP',
  'CONDITIONAL',
];

// 需要作为函数参数处理的元素类型
export const PARAM_ELEMENT_TYPES: ElementType[] = ['text', 'number', 'dropdown', 'colour', 'boolean'];

export const ADDABLE_ELEMENT_TYPES: ElementType[] = ['label', 'text', 'number', 'dropdown', 'colour', 'boolean'];
