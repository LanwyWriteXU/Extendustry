import { PARAM_ELEMENT_TYPES } from './blockTypes';

// 各元素类型的默认字段
const elementFactories = {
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

export const createElement = (type, id, t) => {
  const factory = elementFactories[type];
  if (!factory) throw new Error(`Unknown element type: ${type}`);
  return factory(id, t);
};

export const nextElementId = (elements) => {
  return elements.reduce((max, element) => Math.max(max, element.id || 0), 0) + 1;
};

// 提取需要作为函数参数的元素
export const getBlockParams = (block) => {
  return (block.elements || [])
    .filter((element) => PARAM_ELEMENT_TYPES.includes(element.type))
    .map((element) => ({
      name: element.name,
      elementType: element.type,
      jsType: element.type === 'number' ? 'number' : element.type === 'boolean' ? 'boolean' : 'string',
    }));
};

export const validateOpcode = (opcode) => /^[a-zA-Z0-9_]+$/.test(opcode);
export const validateElementId = (name) => /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name);
