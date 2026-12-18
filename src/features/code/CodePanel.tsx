import Editor from '@monaco-editor/react';
import { Paper, Box, Typography, Stack, Button, Chip } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useLanguage } from '../../shared/i18n/LanguageContext';
import { useFeedback } from '../../shared/feedback/FeedbackProvider';
import { getBlockParams } from '../blocks/blockFactory';
import type { Block } from '../project/types';

interface CodePanelProps {
  block: Block;
  darkMode: boolean;
  onChange: (code: string) => void;
  onReset: () => void;
}

function CodePanel({ block, darkMode, onChange, onReset }: CodePanelProps) {
  const { t } = useLanguage();
  const { confirm } = useFeedback();
  const params = getBlockParams(block);

  const handleReset = async () => {
    const confirmed = await confirm(t('code.resetConfirmTitle'), t('code.resetConfirm'));
    if (confirmed) onReset();
  };

  return (
    <Paper sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
      <Box sx={{ p: 2, pb: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {t('code.title')}
          </Typography>
          <Button size="small" variant="outlined" startIcon={<RefreshIcon />} onClick={handleReset}>
            {t('code.reset')}
          </Button>
        </Stack>
        <Typography variant="caption" color="text.secondary">
          {t('code.tip')}
        </Typography>

        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
          <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5, lineHeight: '24px' }}>
            {t('code.params')}:
          </Typography>
          {params.length === 0 ? (
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: '24px' }}>
              {t('code.noParams')}
            </Typography>
          ) : (
            params.map((param, index) => (
              <Chip
                key={`${param.name}-${index}`}
                size="small"
                label={`${param.name}: ${param.jsType}`}
                variant="outlined"
                sx={{ height: 22 }}
              />
            ))
          )}
        </Stack>
      </Box>

      <Box sx={{ flex: 1, minHeight: 200 }}>
        <Editor
          key={darkMode ? 'dark' : 'light'}
          height="100%"
          defaultLanguage="javascript"
          value={block.code}
          onChange={(value) => onChange(value || '')}
          theme={darkMode ? 'vs-dark' : 'vs-light'}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            tabSize: 2,
            wordWrap: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            formatOnPaste: true,
          }}
        />
      </Box>

      <Box sx={{ px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary">
          {t('code.emptyHint')}
        </Typography>
      </Box>
    </Paper>
  );
}

export default CodePanel;
