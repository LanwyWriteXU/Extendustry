export type BlockType =
  | 'COMMAND'
  | 'REPORTER'
  | 'BOOLEAN'
  | 'EVENT'
  | 'HAT'
  | 'LOOP'
  | 'CONDITIONAL';

export type ElementType =
  | 'label'
  | 'text'
  | 'number'
  | 'dropdown'
  | 'colour'
  | 'boolean'
  | 'statement';

export type DropdownOption = [text: string, value: string];

interface BaseElement {
  id: number;
}

export interface LabelElement extends BaseElement {
  type: 'label';
  text: string;
}

export interface TextElement extends BaseElement {
  type: 'text';
  name: string;
  defaultValue: string;
}

export interface NumberElement extends BaseElement {
  type: 'number';
  name: string;
  defaultValue: number;
}

export interface DropdownElement extends BaseElement {
  type: 'dropdown';
  name: string;
  defaultValue: string;
  options: DropdownOption[];
}

export interface ColourElement extends BaseElement {
  type: 'colour';
  name: string;
  defaultValue: string;
}

export interface BooleanElement extends BaseElement {
  type: 'boolean';
  name: string;
}

export interface StatementElement extends BaseElement {
  type: 'statement';
  name: string;
}

export type BlockElement =
  | LabelElement
  | TextElement
  | NumberElement
  | DropdownElement
  | ColourElement
  | BooleanElement
  | StatementElement;

// 元素属性编辑时允许提交的字段
export interface ElementPatch {
  name?: string;
  text?: string;
  defaultValue?: string | number;
  options?: DropdownOption[];
}

export interface Block {
  id: string;
  opcode: string;
  type: BlockType;
  branchCount: number;
  elements: BlockElement[];
  code: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExtensionSettings {
  extensionName: string;
  extensionId: string;
  author: string;
  license: string;
  description: string;
  color1: string;
  extensionIcon: string;
  blockIcon: string;
}

export interface ProjectFile {
  version: string;
  extensionName: string;
  extensionSettings: ExtensionSettings;
  blocks: Block[];
  savedAt: string;
}

export interface ProjectState {
  settings: ExtensionSettings;
  blocks: Block[];
  currentBlockId: string;
  savedSnapshot: string;
}

export const DEFAULT_SETTINGS: ExtensionSettings = {
  extensionName: 'My Extension',
  extensionId: 'myExtension',
  author: 'Extendustry',
  license: 'MIT',
  description: '',
  color1: '#66CCFF',
  extensionIcon: '',
  blockIcon: '',
};
