import { Paper, Box, Typography, Stack, Button, IconButton, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteIcon from '@mui/icons-material/Delete';
import { useLanguage } from '../../shared/i18n/LanguageContext';
import { useFeedback } from '../../shared/feedback/FeedbackProvider';
import type { Block } from '../project/types';

interface BlockSidebarProps {
  blocks: Block[];
  currentBlockId: string;
  color: string;
  onAdd: () => void;
  onSelect: (id: string) => void;
  onMove: (id: string, offset: number) => void;
  onDelete: (id: string) => void;
}

function BlockSidebar({ blocks, currentBlockId, color, onAdd, onSelect, onMove, onDelete }: BlockSidebarProps) {
  const { t } = useLanguage();
  const { confirm } = useFeedback();
  const isLastBlock = blocks.length <= 1;

  const handleDelete = async (block: Block) => {
    const confirmed = await confirm(t('library.deleteTitle'), t('library.deleteConfirm', { name: block.opcode }));
    if (confirmed) onDelete(block.id);
  };

  return (
    <Paper sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
      <Box sx={{ p: 2, pb: 1.5 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {t('library.title')}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {blocks.length}
          </Typography>
        </Stack>
        <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={onAdd} fullWidth>
          {t('library.add')}
        </Button>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', px: 1, pb: 1 }}>
        {blocks.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>
            {t('library.empty')}
          </Typography>
        ) : (
          <Stack spacing={0.5}>
            {blocks.map((block, index) => {
              const selected = block.id === currentBlockId;
              return (
                <Box
                  key={block.id}
                  onClick={() => onSelect(block.id)}
                  sx={{
                    px: 1,
                    py: 1,
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: selected ? 'primary.main' : 'transparent',
                    bgcolor: selected ? 'action.selected' : 'transparent',
                    '&:hover': { bgcolor: 'action.hover' },
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <Box sx={{ width: 4, alignSelf: 'stretch', bgcolor: color, flexShrink: 0 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                        {block.opcode}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap component="div">
                        {t(`blockTypes.${block.type}`)} · {t('library.elements', { count: block.elements.length })}
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={0} onClick={(event) => event.stopPropagation()}>
                      <Tooltip title={t('library.moveUp')}>
                        <span>
                          <IconButton
                            size="small"
                            disabled={index === 0}
                            onClick={() => onMove(block.id, -1)}
                            sx={{ p: 0.5 }}
                          >
                            <ArrowUpwardIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title={t('library.moveDown')}>
                        <span>
                          <IconButton
                            size="small"
                            disabled={index === blocks.length - 1}
                            onClick={() => onMove(block.id, 1)}
                            sx={{ p: 0.5 }}
                          >
                            <ArrowDownwardIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title={isLastBlock ? t('library.lastBlockTip') : t('library.delete')}>
                        <span>
                          <IconButton
                            size="small"
                            color="error"
                            disabled={isLastBlock}
                            onClick={() => handleDelete(block)}
                            sx={{ p: 0.5 }}
                          >
                            <DeleteIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Stack>
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>
    </Paper>
  );
}

export default BlockSidebar;
