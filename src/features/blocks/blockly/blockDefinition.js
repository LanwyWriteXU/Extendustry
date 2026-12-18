import Blockly from 'blockly';
import 'blockly/blocks';
import 'blockly/javascript';
import { BLOCK_TYPES } from '../blockTypes';

// 布尔值开启新的 ValueInput 分组，其余元素归入同一个 Input
const groupElements = (elements) => {
  const groups = [];
  let current = [];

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

const appendElementField = (input, element) => {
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
    case 'dropdown':
      input.appendField(
        new Blockly.FieldDropdown(element.options?.length ? element.options : [['选项1', 'OPT1']]),
        `FIELD_DROPDOWN_${element.id}`
      );
      break;
    case 'colour':
      input.appendField(new Blockly.FieldColour(element.defaultValue || '#ff0000'), `FIELD_COLOUR_${element.id}`);
      break;
    default:
      break;
  }
};

// 将积木数据注册成 Blockly 积木类型
const defineBlockType = (typeName, block, color) => {
  Blockly.Blocks[typeName] = {
    init() {
      this.setInputsInline(true);

      const meta = BLOCK_TYPES[block.type] || BLOCK_TYPES.COMMAND;
      if (meta.previous) this.setPreviousStatement(true, null);
      if (meta.next) this.setNextStatement(true, null);
      if (meta.output) this.setOutput(true, meta.output);

      groupElements(block.elements || []).forEach((group) => {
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
          .setAlign(Blockly.ALIGN_RIGHT)
          .appendField(new Blockly.FieldImage('./repeat.svg', 20, 20, { alt: '*', flipRtl: 'FALSE' }));
      }

      this.setColour(color);
      this.setTooltip(block.opcode || '');
      this.setHelpUrl('');
    },
  };
};

// 创建 Blockly 工作区，readOnly 用于只读场景
export const createWorkspace = (container, { readOnly = false, scale = 1 } = {}) => {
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
export const renderBlock = (workspace, block, color, { center = false } = {}) => {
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
