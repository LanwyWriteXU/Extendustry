import { BLOCK_TYPES, PARAM_ELEMENT_TYPES } from '../blocks/blockTypes';
import { adjustColor } from '../../shared/utils/color';
import { buildFallbackCode } from './codeTemplate';
import type { Block, DropdownOption, ExtensionSettings } from '../project/types';

interface ScratchArgument {
  type: string;
  defaultValue?: string | number;
  menu?: string;
}

type MenuMap = Record<string, { items: DropdownOption[] }>;

// 转义 JS 字符串中的特殊字符
const escapeString = (str: string | undefined): string => {
  if (!str) return '';
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')
    .replace(/\f/g, '\\f');
};

const toClassName = (name: string): string => {
  const cleaned = String(name || '').replace(/[^a-zA-Z0-9_$]/g, '');
  if (!cleaned) return 'CustomExtension';
  return /^[0-9]/.test(cleaned) ? `Extension${cleaned}` : cleaned;
};

// 生成积木显示文本，参数用 [name] 占位
const buildBlockText = (block: Block): string => {
  const elements = block.elements;

  if (block.type === 'CONDITIONAL') {
    const branches: string[] = [];
    let current = '';

    elements.forEach((element) => {
      if (element.type === 'label') {
        current += `${element.text} `;
      } else if (element.type === 'statement') {
        if (current.trim()) branches.push(current.trim());
        current = '';
      } else {
        current += `[${element.name}] `;
      }
    });
    if (current.trim()) branches.push(current.trim());

    return `[${branches.map((text) => `Scratch.translate("${escapeString(text)}")`).join(', ')}]`;
  }

  let text = '';
  elements.forEach((element) => {
    text += element.type === 'label' ? `${element.text} ` : `[${element.name}] `;
  });
  return `Scratch.translate("${escapeString(text.trim())}")`;
};

// 生成 arguments 定义，同时收集下拉菜单
const buildArguments = (block: Block, menus: MenuMap): Record<string, ScratchArgument> => {
  const args: Record<string, ScratchArgument> = {};

  block.elements.forEach((element) => {
    if (!PARAM_ELEMENT_TYPES.includes(element.type)) return;

    if (element.type === 'text') {
      args[element.name] = { type: 'Scratch.ArgumentType.STRING', defaultValue: element.defaultValue || '' };
    } else if (element.type === 'number') {
      args[element.name] = { type: 'Scratch.ArgumentType.NUMBER', defaultValue: element.defaultValue || 0 };
    } else if (element.type === 'dropdown') {
      args[element.name] = {
        type: 'Scratch.ArgumentType.STRING',
        defaultValue: element.defaultValue || element.options[0]?.[1] || '',
        menu: `${element.name}_menu`,
      };
      menus[`${element.name}_menu`] = { items: element.options };
    } else if (element.type === 'colour') {
      args[element.name] = { type: 'Scratch.ArgumentType.COLOR', defaultValue: element.defaultValue || '#ff0000' };
    } else if (element.type === 'boolean') {
      args[element.name] = { type: 'Scratch.ArgumentType.BOOLEAN' };
    }
  });

  return args;
};

const buildBlockDefinition = (block: Block, menus: MenuMap): string => {
  const blockType = (BLOCK_TYPES[block.type] || BLOCK_TYPES.COMMAND).scratchType;
  const args = buildArguments(block, menus);
  const argsText = JSON.stringify(args, null, 2).replace(
    /"Scratch\.ArgumentType\.(\w+)"/g,
    'Scratch.ArgumentType.$1'
  );

  const lines = [
    '        {',
    `          "opcode": "${escapeString(block.opcode)}",`,
    `          "blockType": ${blockType},`,
    `          "text": ${buildBlockText(block)},`,
    `          "arguments": ${argsText}`,
  ];

  if (block.type === 'CONDITIONAL' && block.branchCount) {
    lines.push(`          ,"branchCount": ${block.branchCount}`);
  }
  lines.push('        }');
  return lines.join('\n');
};

const buildMenus = (menus: MenuMap): string => {
  const entries = Object.entries(menus);
  if (entries.length === 0) return '';

  const body = entries
    .map(([menuName, menu]) => {
      const items = menu.items.map(([text, value]) => ({ text: escapeString(text), value: escapeString(value) }));
      return `          ${menuName}: { items: ${JSON.stringify(items)} }`;
    })
    .join(',\n');

  return `,\n        menus: {\n${body}\n        }`;
};

// 生成完整的 Scratch 非沙盒扩展代码
export const generateExtensionCode = (settings: ExtensionSettings, blocks: Block[]): string | null => {
  if (blocks.length === 0) return null;

  const menus: MenuMap = {};
  const blockDefinitions = blocks.map((block) => buildBlockDefinition(block, menus)).join(',\n');
  const methods = blocks.map((block) => `    ${buildFallbackCode(block)}`).join('\n\n');

  const className = toClassName(settings.extensionName);
  const name = escapeString(settings.extensionName || 'MyExtension');
  const color = settings.color1 || '#66CCFF';
  const iconLines = [
    settings.extensionIcon ? `  const EXTENSION_ICON = '${settings.extensionIcon}';` : '',
    settings.blockIcon ? `  const BLOCK_ICON = '${settings.blockIcon}';` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `// Name: ${name}
// ID: ${escapeString(settings.extensionId)}
// Author: ${escapeString(settings.author)}
// Description: ${escapeString(settings.description)}
// License: ${escapeString(settings.license)}
// Made with Extendustry<https://cyberneko.cn/Extendustry>

(function (Scratch) {
  "use strict";

  if (!Scratch.extensions.unsandboxed) {
    throw new Error("${name} extension must be run unsandboxed");
  }
${iconLines ? `\n${iconLines}\n` : ''}
  class ${className} {
    getInfo() {
      const info = {
        id: "${escapeString(settings.extensionId)}",
        name: Scratch.translate("${name}"),
        color1: "${color}",
        color2: "${adjustColor(color, -20)}",
        color3: "${adjustColor(color, 20)}",
        blocks: [
${blockDefinitions}
        ]${buildMenus(menus)}
      };
${settings.extensionIcon ? '\n      info.menuIconURI = EXTENSION_ICON;\n' : ''}${settings.blockIcon ? '\n      info.blockIconURI = BLOCK_ICON;\n' : ''}
      return info;
    }

${methods}
  }

  Scratch.extensions.register(new ${className}());
})(Scratch);`;
};

export const downloadExtension = (settings: ExtensionSettings, blocks: Block[]): boolean => {
  const code = generateExtensionCode(settings, blocks);
  if (!code) return false;

  const blob = new Blob([code], { type: 'application/javascript' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${String(settings.extensionName || 'MyExtension').replace(/\s+/g, '_')}.js`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
};
