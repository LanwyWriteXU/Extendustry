import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  TextField,
  Typography,
  Stack,
  Tooltip,
  Chip,
  Divider,
} from '@mui/material';
import LanguageIcon from '@mui/icons-material/Language';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useLanguage } from '../../shared/i18n/LanguageContext';
import logo from '../../../logo.svg';

interface ProjectToolbarProps {
  projectName: string;
  dirty: boolean;
  onProjectNameChange: (name: string) => void;
  onNew: () => void | Promise<void>;
  onOpen: () => void | Promise<void>;
  onSave: (forceSaveAs: boolean) => void | Promise<void>;
  onExport: () => void;
  onOpenSettings: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

function ProjectToolbar({
  projectName,
  dirty,
  onProjectNameChange,
  onNew,
  onOpen,
  onSave,
  onExport,
  onOpenSettings,
  darkMode,
  onToggleDarkMode,
}: ProjectToolbarProps) {
  const { t, language, setLanguage, supportedLanguages } = useLanguage();
  const [fileMenuAnchor, setFileMenuAnchor] = useState<HTMLElement | null>(null);
  const [languageMenuAnchor, setLanguageMenuAnchor] = useState<HTMLElement | null>(null);

  const runFileAction = (action: () => void | Promise<void>) => {
    setFileMenuAnchor(null);
    action();
  };

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: '1px solid', borderColor: 'divider' }}
    >
      <Toolbar variant="dense" sx={{ gap: 1 }}>
        <Box component="img" src={logo} alt="Extendustry" sx={{ height: 28, width: 28 }} />
        <Box
          component="img"
          src={language === 'en-US' ? './title-en.svg' : './title.svg'}
          alt="Extendustry"
          sx={{ height: 32, mr: 1 }}
        />

        <Button color="inherit" onClick={(event) => setFileMenuAnchor(event.currentTarget)} sx={{ px: 1.5 }}>
          {t('project.file')}
        </Button>
        <Menu
          anchorEl={fileMenuAnchor}
          open={Boolean(fileMenuAnchor)}
          onClose={() => setFileMenuAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        >
          <MenuItem onClick={() => runFileAction(onNew)}>{t('project.newProject')}</MenuItem>
          <MenuItem onClick={() => runFileAction(onOpen)}>{t('project.openProject')}</MenuItem>
          <MenuItem onClick={() => runFileAction(() => onSave(false))}>{t('project.saveProject')}</MenuItem>
          <MenuItem onClick={() => runFileAction(() => onSave(true))}>{t('project.saveAs')}</MenuItem>
          <Divider />
          <MenuItem onClick={() => runFileAction(onExport)}>{t('project.exportExtension')}</MenuItem>
        </Menu>

        <Button color="inherit" onClick={onOpenSettings} sx={{ px: 1.5 }}>
          {t('project.settings')}
        </Button>

        <TextField
          value={projectName}
          onChange={(event) => onProjectNameChange(event.target.value)}
          placeholder={t('project.namePlaceholder')}
          sx={{ width: 220, ml: 1 }}
        />

        {dirty && <Chip label={t('project.unsaved')} size="small" color="warning" variant="outlined" />}

        <Box sx={{ flex: 1 }} />

        <Stack direction="row" spacing={0.5} alignItems="center">
          <Tooltip title={t('buttons.language')}>
            <IconButton color="inherit" onClick={(event) => setLanguageMenuAnchor(event.currentTarget)}>
              <LanguageIcon />
            </IconButton>
          </Tooltip>
          <Menu
            anchorEl={languageMenuAnchor}
            open={Boolean(languageMenuAnchor)}
            onClose={() => setLanguageMenuAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            {Object.entries(supportedLanguages).map(([code, info]) => (
              <MenuItem
                key={code}
                selected={language === code}
                onClick={() => {
                  setLanguage(code);
                  setLanguageMenuAnchor(null);
                }}
              >
                <Typography variant="body2">
                  {info.flag} {info.name}
                </Typography>
              </MenuItem>
            ))}
          </Menu>

          <Tooltip title={darkMode ? t('buttons.lightMode') : t('buttons.darkMode')}>
            <IconButton color="inherit" onClick={onToggleDarkMode}>
              {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>
        </Stack>
      </Toolbar>
    </AppBar>
  );
}

export default ProjectToolbar;
