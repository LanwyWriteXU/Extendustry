import type { Translator } from '../../shared/i18n/LanguageContext';
import { getBlockParams } from '../blocks/blockFactory';
import type { Block } from '../project/types';

// 按积木类型生成默认实现代码（class 方法格式）
export const buildDefaultCode = (block: Block, t?: Translator): string => {
  const params = getBlockParams(block);
  const lines = [`${block.opcode}(args) {`];

  params.forEach((param) => {
    lines.push(`  const ${param.name} = args.${param.name};`);
  });

  if (params.length > 0) {
    lines.push(`  console.log(${params.map((param) => param.name).join(', ')});`);
  }

  lines.push(`  ${t ? t('code.todo') : '// TODO: Implement your logic here'}`);

  if (block.type === 'REPORTER') {
    lines.push("  return '';");
  } else if (block.type === 'BOOLEAN') {
    lines.push('  return false;');
  }

  lines.push('}');
  return lines.join('\n');
};

// 导出时如果用户没写代码，生成一个最小可用实现
export const buildFallbackCode = (block: Block): string => {
  if (block.code && block.code.trim()) return block.code;

  const params = getBlockParams(block);
  const lines = [`${block.opcode}(args) {`];
  params.forEach((param) => lines.push(`  const ${param.name} = args.${param.name};`));
  if (block.type === 'REPORTER') lines.push("  return '';");
  if (block.type === 'BOOLEAN') lines.push('  return false;');
  lines.push('}');
  return lines.join('\n');
};
