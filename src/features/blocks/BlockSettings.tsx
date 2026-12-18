import { Paper, Typography, Box, TextField, Select, MenuItem, Stack } from '@mui/material';
import { useLanguage } from '../../shared/i18n/LanguageContext';
import { BLOCK_TYPE_LIST } from './blockTypes';
import { validateOpcode } from './blockFactory';
import type { Block, BlockType } from '../project/types';

interface BlockSettingsProps {
  block: Block;
  blocks: Block[];
  onChange: (patch: Partial<Block>) => void;
}

function BlockSettings({ block, blocks, onChange }: BlockSettingsProps) {
  const { t } = useLanguage();

  const opcode = block.opcode || '';
  const isDuplicate =
    opcode.trim() !== '' && blocks.some((item) => item.id !== block.id && item.opcode === opcode);

  let opcodeError = '';
  if (opcode.trim() === '') {
    opcodeError = t('validation.opcodeRequired');
  } else if (!validateOpcode(opcode)) {
    opcodeError = t('validation.opcodeInvalid');
  } else if (isDuplicate) {
    opcodeError = t('validation.opcodeDuplicate');
  }

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5 }}>
        {t('designer.settingsTitle')}
      </Typography>

      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Box sx={{ flex: 2, minWidth: 200 }}>
          <Typography variant="caption" color="text.secondary">
            {t('designer.opcode')}
          </Typography>
          <TextField
            value={opcode}
            onChange={(event) => onChange({ opcode: event.target.value })}
            placeholder={t('designer.opcodePlaceholder')}
            fullWidth
            error={Boolean(opcodeError)}
            helperText={opcodeError || ' '}
            sx={{ mt: 0.5 }}
          />
        </Box>

        <Box sx={{ flex: 1, minWidth: 140 }}>
          <Typography variant="caption" color="text.secondary">
            {t('designer.blockType')}
          </Typography>
          <Select
            value={block.type}
            onChange={(event) => onChange({ type: event.target.value as BlockType })}
            fullWidth
            size="small"
            sx={{ mt: 0.5 }}
          >
            {BLOCK_TYPE_LIST.map((type) => (
              <MenuItem key={type} value={type}>
                {t(`blockTypes.${type}`)}
              </MenuItem>
            ))}
          </Select>
        </Box>

        {block.type === 'CONDITIONAL' && (
          <Box sx={{ width: 110 }}>
            <Typography variant="caption" color="text.secondary">
              {t('designer.branchCount')}
            </Typography>
            <TextField
              type="number"
              value={block.branchCount}
              onChange={(event) =>
                onChange({ branchCount: Math.max(1, parseInt(event.target.value, 10) || 1) })
              }
              fullWidth
              inputProps={{ min: 1 }}
              sx={{ mt: 0.5 }}
            />
          </Box>
        )}
      </Stack>
    </Paper>
  );
}

export default BlockSettings;
