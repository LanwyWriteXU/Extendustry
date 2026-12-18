import type { ChangeEvent } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Stack,
  Box,
  Typography,
  IconButton,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useLanguage } from '../../shared/i18n/LanguageContext';
import { useFeedback } from '../../shared/feedback/FeedbackProvider';
import { adjustColor } from '../../shared/utils/color';
import { validateExtensionId } from './projectModel';
import type { ExtensionSettings } from './types';

const LICENSE_OPTIONS = ['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause', 'MPL-2.0', 'Unlicense'];
const ICON_SIZE_LIMIT = 100 * 1024;

type IconField = 'extensionIcon' | 'blockIcon';

interface ProjectSettingsDialogProps {
  open: boolean;
  settings: ExtensionSettings;
  onChange: (patch: Partial<ExtensionSettings>) => void;
  onClose: () => void;
  onSave: () => void;
}

function ProjectSettingsDialog({ open, settings, onChange, onClose, onSave }: ProjectSettingsDialogProps) {
  const { t } = useLanguage();
  const { notifyError } = useFeedback();

  const update = (patch: Partial<ExtensionSettings>) => onChange(patch);

  const handleIconUpload = (event: ChangeEvent<HTMLInputElement>, field: IconField) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      notifyError(t('validation.imageOnly'));
      return;
    }
    if (file.size > ICON_SIZE_LIMIT) {
      notifyError(t('validation.imageTooLarge'));
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const result = String(loadEvent.target?.result || '');
      update(field === 'extensionIcon' ? { extensionIcon: result } : { blockIcon: result });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!validateExtensionId(settings.extensionId)) {
      notifyError(t('validation.extensionIdInvalid'));
      return;
    }
    if (!settings.extensionName.trim()) {
      notifyError(t('validation.extensionNameRequired'));
      return;
    }
    onSave();
  };

  const renderIconField = (field: IconField, label: string, tip: string) => (
    <Box sx={{ flex: 1 }}>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        {label}
      </Typography>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box
          sx={{
            width: 56,
            height: 56,
            border: '1px dashed',
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            bgcolor: 'background.default',
            flexShrink: 0,
          }}
        >
          {settings[field] ? (
            <Box component="img" src={settings[field]} alt={label} sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            <Typography variant="caption" color="text.secondary">
              {t('settings.noIcon')}
            </Typography>
          )}
        </Box>
        <Stack spacing={0.5}>
          <Button variant="outlined" size="small" component="label">
            {t('settings.uploadIcon')}
            <input type="file" accept="image/*" hidden onChange={(event) => handleIconUpload(event, field)} />
          </Button>
          {settings[field] && (
            <Button
              variant="outlined"
              color="error"
              size="small"
              onClick={() => update(field === 'extensionIcon' ? { extensionIcon: '' } : { blockIcon: '' })}
            >
              {t('settings.removeIcon')}
            </Button>
          )}
        </Stack>
      </Stack>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
        {tip}
      </Typography>
    </Box>
  );

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ position: 'relative', pr: 6 }}>
        {t('settings.title')}
        <IconButton onClick={onClose} sx={{ position: 'absolute', right: 8, top: 8, color: 'text.secondary' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2.5} sx={{ mt: 1 }}>
          <Stack direction="row" spacing={3}>
            {renderIconField('extensionIcon', t('settings.extensionIcon'), t('settings.extensionIconTip'))}
            {renderIconField('blockIcon', t('settings.blockIcon'), t('settings.blockIconTip'))}
          </Stack>

          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {t('settings.color')}
            </Typography>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <input
                type="color"
                value={settings.color1}
                onChange={(event) => update({ color1: event.target.value })}
                style={{ width: 48, height: 36, cursor: 'pointer', border: 'none', padding: 0, background: 'none' }}
              />
              <TextField value={settings.color1} onChange={(event) => update({ color1: event.target.value })} sx={{ flex: 1 }} />
              <Stack direction="row" spacing={0.5}>
                {[0, -20, 20].map((amount) => (
                  <Box
                    key={amount}
                    title={String(amount)}
                    sx={{ width: 32, height: 32, bgcolor: adjustColor(settings.color1, amount), border: '1px solid', borderColor: 'divider' }}
                  />
                ))}
              </Stack>
            </Stack>
          </Box>

          <TextField
            label={t('settings.extensionName')}
            value={settings.extensionName}
            onChange={(event) => update({ extensionName: event.target.value })}
            fullWidth
          />

          <TextField
            label={t('settings.extensionId')}
            value={settings.extensionId}
            onChange={(event) => update({ extensionId: event.target.value })}
            error={settings.extensionId.length > 0 && !validateExtensionId(settings.extensionId)}
            helperText={
              settings.extensionId.length > 0 && !validateExtensionId(settings.extensionId)
                ? t('validation.extensionIdInvalid')
                : t('settings.extensionIdTip')
            }
            fullWidth
          />

          <Stack direction="row" spacing={2}>
            <TextField
              label={t('settings.author')}
              value={settings.author}
              onChange={(event) => update({ author: event.target.value })}
              sx={{ flex: 1 }}
            />
            <TextField
              select
              label={t('settings.license')}
              value={settings.license}
              onChange={(event) => update({ license: event.target.value })}
              sx={{ flex: 1 }}
            >
              {LICENSE_OPTIONS.map((license) => (
                <MenuItem key={license} value={license}>
                  {license}
                </MenuItem>
              ))}
            </TextField>
          </Stack>

          <TextField
            label={t('settings.description')}
            value={settings.description}
            onChange={(event) => update({ description: event.target.value })}
            multiline
            rows={3}
            fullWidth
          />
        </Stack>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>{t('settings.cancel')}</Button>
        <Button onClick={handleSave} variant="contained">
          {t('settings.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ProjectSettingsDialog;
