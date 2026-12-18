import React, { useMemo, useState } from 'react';
import { Box, Paper, Typography, Stack, ThemeProvider, CssBaseline } from '@mui/material';
import { LanguageProvider, useLanguage } from './shared/i18n/LanguageContext';
import { FeedbackProvider, useFeedback } from './shared/feedback/FeedbackProvider';
import { buildTheme, readDarkMode, saveDarkMode } from './app/theme';
import { useProject } from './features/project/useProject';
import ProjectToolbar from './features/project/ProjectToolbar';
import ProjectSettingsDialog from './features/project/ProjectSettingsDialog';
import BlockSidebar from './features/blocks/BlockSidebar';
import BlockSettings from './features/blocks/BlockSettings';
import ElementList from './features/blocks/ElementList';
import BlockCanvas from './features/blocks/blockly/BlockCanvas';
import CodePanel from './features/code/CodePanel';
import { buildDefaultCode } from './features/code/codeTemplate';

function AppContent() {
  const { t } = useLanguage();
  const { notifySuccess } = useFeedback();
  const { settings, blocks, currentBlock, dirty, actions } = useProject();

  const [darkMode, setDarkMode] = useState(readDarkMode);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const theme = useMemo(() => buildTheme(darkMode), [darkMode]);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    saveDarkMode(next);
  };

  const handleSettingsSave = () => {
    setSettingsOpen(false);
    notifySuccess(t('messages.settingsSaved'));
  };

  const handleResetCode = () => {
    actions.updateCode(buildDefaultCode(currentBlock, t));
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', bgcolor: 'background.default' }}>
        <ProjectToolbar
          projectName={settings.extensionName}
          dirty={dirty}
          onProjectNameChange={(extensionName) => actions.updateSettings({ extensionName })}
          onNew={actions.newProject}
          onOpen={actions.openProject}
          onSave={actions.saveProject}
          onSaveAs={() => actions.saveProject(true)}
          onExport={actions.exportProject}
          onOpenSettings={() => setSettingsOpen(true)}
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
        />

        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '260px minmax(0, 1fr) minmax(320px, 440px)' },
            gap: 2,
            p: 2,
            overflowY: { xs: 'auto', lg: 'hidden' },
          }}
        >
          <BlockSidebar
            blocks={blocks}
            currentBlockId={currentBlock.id}
            color={settings.color1}
            onAdd={actions.addBlock}
            onSelect={actions.selectBlock}
            onMove={actions.moveBlock}
            onDelete={actions.deleteBlock}
          />

          <Stack spacing={2} sx={{ minHeight: 0, minWidth: 0, overflowY: 'auto' }}>
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {t('designer.previewTitle')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t('designer.previewTip')}
              </Typography>
              <Box sx={{ mt: 1.5, bgcolor: 'background.default', border: '1px solid', borderColor: 'divider' }}>
                <BlockCanvas block={currentBlock} color={settings.color1} height={220} debounce={150} />
              </Box>
            </Paper>

            <BlockSettings block={currentBlock} blocks={blocks} onChange={actions.updateBlock} />

            <ElementList
              elements={currentBlock.elements}
              onAdd={actions.addElement}
              onChange={actions.updateElement}
              onMove={actions.moveElement}
              onRemove={actions.removeElement}
            />
          </Stack>

          <CodePanel block={currentBlock} darkMode={darkMode} onChange={actions.updateCode} onReset={handleResetCode} />
        </Box>

        <ProjectSettingsDialog
          open={settingsOpen}
          settings={settings}
          onChange={actions.updateSettings}
          onClose={() => setSettingsOpen(false)}
          onSave={handleSettingsSave}
        />
      </Box>
    </ThemeProvider>
  );
}

function App() {
  return (
    <LanguageProvider>
      <FeedbackProvider>
        <AppContent />
      </FeedbackProvider>
    </LanguageProvider>
  );
}

export default App;
