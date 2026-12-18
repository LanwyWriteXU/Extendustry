import type { Translator } from '../../shared/i18n/LanguageContext';
import { PARAM_ELEMENT_TYPES } from './blockTypes';
import type { Block, BlockElement, ElementType } from '../project/types';

// 各元素类型的默认字段
const elementFactories: Record<ElementType, (id: number, t: Translator) => BlockElement> = {
  label: (id, t) => ({ id, type: 'label', text: t('elements.newLabel') }),
  text: (id, t) => ({ id, type: 'text', name: `FIELD_TEXT_${id}`, defaultValue: t('elements.newText') }),
  number: (id) => ({ id, type: 'number', name: `FIELD_NUMBER_${id}`, defaultValue: 0 }),
  dropdown: (id, t) => ({
    id,
    type: 'dropdown',
    name: `FIELD_DROPDOWN_${id}`,
    defaultValue: 'OPT1',
    options: [
      [t('elements.option1'), 'OPT1'],
      [t('elements.option2'), 'OPT2'],
      [t('elements.option3'), 'OPT3'],
    ],
  }),
  colour: (id) => ({ id, type: 'colour', name: `FIELD_COLOUR_${id}`, defaultValue: '#ff0000' }),
  boolean: (id) => ({ id, type: 'boolean', name: `BOOLEAN_${id}` }),
  statement: (id) => ({ id, type: 'statement', name: `STACK_${id}` }),
};

export const createElement = (type: ElementType, id: number, t: Translator): BlockElement => {
  return elementFactories[type](id, t);
};

export const nextElementId = (elements: BlockElement[]): number => {
  return elements.reduce((max, element) => Math.max(max, element.id || 0), 0) + 1;
};

export interface BlockParam {
  name: string;
  elementType: ElementType;
  jsType: 'string' | 'number' | 'boolean';
}

// 提取需要作为函数参数的元素
export const getBlockParams = (block: Block): BlockParam[] => {
  const params: BlockParam[] = [];

  block.elements.forEach((element) => {
    if (!PARAM_ELEMENT_TYPES.includes(element.type)) return;
    if (element.type === 'label') return;

    params.push({
      name: element.name,
      elementType: element.type,
      jsType: element.type === 'number' ? 'number' : element.type === 'boolean' ? 'boolean' : 'string',
    });
  });

  return params;
};

export const validateOpcode = (opcode: string): boolean => /^[a-zA-Z0-9_]+$/.test(opcode);
export const validateElementId = (name: string): boolean => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name);
