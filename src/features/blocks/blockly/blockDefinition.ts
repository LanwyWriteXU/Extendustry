import * as Blockly from 'blockly';
import { FieldColour } from '@blockly/field-colour';
import { BLOCK_TYPES } from '../blockTypes';
import type { Block, BlockElement, DropdownOption } from '../../project/types';

// 布尔值开启新的 ValueInput 分组，其余元素归入同一个 Input
const groupElements = (elements: BlockElement[]): BlockElement[][] => {
  const groups: BlockElement[][] = [];
  let current: BlockElement[] = [];

  elements.forEach((element) => {
    if (element.type === 'boolean') {
      current.push(element);
      groups.push(current);
      current = [];
    } else {
      current.push(element);
    }
  });
  if (current.length > 0) groups.push(current);
  return groups;
};

type InputWithFields = ReturnType<Blockly.Block['appendDummyInput']>;

const appendElementField = (input: InputWithFields, element: BlockElement): void => {
  switch (element.type) {
    case 'label':
      input.appendField(element.text);
      break;
    case 'text':
      input.appendField(new Blockly.FieldTextInput(element.defaultValue || '文本'), `FIELD_TEXT_${element.id}`);
      break;
    case 'number':
      input.appendField(new Blockly.FieldNumber(element.defaultValue ?? 0), `FIELD_NUMBER_${element.id}`);
      break;
    case 'dropdown': {
      const options: DropdownOption[] = element.options.length > 0 ? element.options : [['选项1', 'OPT1']];
      input.appendField(new Blockly.FieldDropdown(options), `FIELD_DROPDOWN_${element.id}`);
      break;
    }
    case 'colour':
      input.appendField(new FieldColour(element.defaultValue || '#ff0000'), `FIELD_COLOUR_${element.id}`);
      break;
    default:
      break;
  }
};

// 将积木数据注册成 Blockly 13 积木类型
const defineBlockType = (typeName: string, block: Block, color: string): void => {
  Blockly.Blocks[typeName] = {
    init(this: Blockly.Block) {
      this.setInputsInline(true);

      const meta = BLOCK_TYPES[block.type] || BLOCK_TYPES.COMMAND;
      if (meta.previous) this.setPreviousStatement(true, null);
      if (meta.next) this.setNextStatement(true, null);
      if (meta.output) this.setOutput(true, meta.output);

      groupElements(block.elements).forEach((group) => {
        const booleanElement = group.find((element) => element.type === 'boolean');

        if (booleanElement) {
          const input = this.appendValueInput(`BOOLEAN_${booleanElement.id}`).setCheck('Boolean');
          group
            .filter((element) => element !== booleanElement)
            .forEach((element) => appendElementField(input, element));
        } else {
          const input = this.appendDummyInput();
          group.forEach((element) => appendElementField(input, element));
        }
      });

      if (block.type === 'CONDITIONAL') {
        const count = Math.max(1, Number(block.branchCount) || 1);
        for (let i = 0; i < count; i++) {
          this.appendStatementInput(`BRANCH_${i}`).setCheck(null);
        }
      } else if (block.type === 'LOOP') {
        this.appendStatementInput('BRANCH_0').setCheck(null);
        this.appendEndRowInput()
          .setAlign(Blockly.inputs.Align.RIGHT)
          .appendField(new Blockly.FieldImage('./repeat.svg', 20, 20, '*', undefined, false));
      }

      this.setColour(color);
      this.setTooltip(block.opcode || '');
      this.setHelpUrl('');
    },
  };
};

interface WorkspaceOptions {
  readOnly?: boolean;
  scale?: number;
}

// 创建 Blockly 工作区，readOnly 用于只读场景
export const createWorkspace = (
  container: HTMLElement,
  { readOnly = false, scale = 1 }: WorkspaceOptions = {}
): Blockly.WorkspaceSvg => {
  const workspace = Blockly.inject(container, {
    renderer: 'zelos',
    theme: Blockly.Themes.Classic,
    media: './media',
    scrollbars: !readOnly,
    readOnly,
    zoom: readOnly
      ? { controls: false, wheel: false, startScale: scale, maxScale: scale, minScale: scale, scaleSpeed: 1 }
      : { controls: true, wheel: true, startScale: 1, maxScale: 1.5, minScale: 0.5, scaleSpeed: 1.2 },
    grid: { spacing: 1, length: 1, colour: 'transparent', snap: false },
    move: readOnly
      ? { scrollbars: false, drag: false, wheel: false }
      : { scrollbars: true, drag: true, wheel: true },
  });

  // 禁用浏览器右键菜单
  workspace.getCanvas().addEventListener('contextmenu', (event) => {
    event.preventDefault();
    event.stopPropagation();
  });

  return workspace;
};

// 将积木渲染到工作区
export const renderBlock = (
  workspace: Blockly.WorkspaceSvg,
  block: Block,
  color: string,
  { center = false }: { center?: boolean } = {}
): void => {
  const typeName = `extendustry_block_${block.id}`;
  defineBlockType(typeName, block, color);

  workspace.clear();
  const instance = workspace.newBlock(typeName);
  instance.initSvg();
  instance.render();
  instance.setDeletable(false);
  instance.setMovable(false);

  if (center) {
    const container = workspace.getInjectionDiv().parentElement;
    const width = container?.clientWidth || 240;
    const height = container?.clientHeight || 120;
    const x = Math.max(8, (width - instance.width) / 2);
    const y = Math.max(8, (height - instance.height) / 2);
    instance.moveBy(x, y);
  } else {
    instance.moveBy(24, 24);
  }

  workspace.clearUndo();
};
