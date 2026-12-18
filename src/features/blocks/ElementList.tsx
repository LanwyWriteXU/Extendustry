import { useState } from 'react';
import {
  Paper,
  Box,
  Typography,
  Stack,
  IconButton,
  Tooltip,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  MenuItem,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteIcon from '@mui/icons-material/Delete';
import { useLanguage } from '../../shared/i18n/LanguageContext';
import AddElementMenu from './AddElementMenu';
import { validateElementId } from './blockFactory';
import type { BlockElement, DropdownOption, ElementPatch, ElementType } from '../project/types';

const TYPE_COLORS: Record<ElementType, string> = {
  label: '#3b82f6',
  text: '#8b5cf6',
  number: '#10b981',
  dropdown: '#06b6d4',
  colour: '#ec4899',
  boolean: '#f59e0b',
  statement: '#64748b',
};

interface ElementEditorProps {
  element: BlockElement;
  index: number;
  elements: BlockElement[];
  onChange: (index: number, patch: ElementPatch) => void;
}

function ElementEditor({ element, index, elements, onChange }: ElementEditorProps) {
  const { t } = useLanguage();
  const update = (patch: ElementPatch) => onChange(index, patch);

  const isParamElement = element.type !== 'label';
  const name = element.type !== 'label' ? element.name : '';
  const nameError = !isParamElement
    ? ''
    : name.trim() === ''
      ? t('validation.idRequired')
      : !validateElementId(name)
        ? t('validation.idInvalid')
        : elements.some((item) => item.type !== 'label' && item.id !== element.id && item.name === name)
          ? t('validation.idDuplicate')
          : '';

  return (
    <>
      {isParamElement && (
        <Box sx={{ mb: 1.5 }}>
          <Typography variant="caption" color="text.secondary">
            {t('elements.id')}
          </Typography>
          <TextField
            value={name}
            onChange={(event) => update({ name: event.target.value })}
            fullWidth
            error={Boolean(nameError)}
            helperText={nameError || ' '}
            sx={{ mt: 0.5 }}
          />
        </Box>
      )}

      {element.type === 'label' && (
        <TextField
          label={t('elements.text')}
          value={element.text}
          onChange={(event) => update({ text: event.target.value })}
          fullWidth
        />
      )}

      {element.type === 'text' && (
        <TextField
          label={t('elements.defaultValue')}
          value={element.defaultValue}
          onChange={(event) => update({ defaultValue: event.target.value })}
          fullWidth
        />
      )}

      {element.type === 'number' && (
        <TextField
          label={t('elements.defaultValue')}
          type="number"
          value={element.defaultValue}
          onChange={(event) =>
            update({ defaultValue: event.target.value === '' ? 0 : Number(event.target.value) })
          }
          fullWidth
        />
      )}

      {element.type === 'colour' && (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <input
            type="color"
            value={element.defaultValue}
            onChange={(event) => update({ defaultValue: event.target.value })}
            style={{ width: 44, height: 36, cursor: 'pointer', border: 'none', padding: 0, background: 'none' }}
          />
          <TextField
            label={t('elements.defaultValue')}
            value={element.defaultValue}
            onChange={(event) => update({ defaultValue: event.target.value })}
            fullWidth
          />
        </Stack>
      )}

      {element.type === 'dropdown' && (
        <DropdownEditor element={element} update={update} />
      )}
    </>
  );
}

interface DropdownEditorProps {
  element: Extract<BlockElement, { type: 'dropdown' }>;
  update: (patch: ElementPatch) => void;
}

function DropdownEditor({ element, update }: DropdownEditorProps) {
  const { t } = useLanguage();
  const options = element.options;

  return (
    <Stack spacing={1.5}>
      <TextField
        select
        label={t('elements.defaultValue')}
        value={
          options.some((option) => option[1] === element.defaultValue)
            ? element.defaultValue
            : options[0]?.[1] || ''
        }
        onChange={(event) => update({ defaultValue: event.target.value })}
        fullWidth
      >
        {options.map((option, optionIndex) => (
          <MenuItem key={`${option[1]}-${optionIndex}`} value={option[1]}>
            {option[0]}
          </MenuItem>
        ))}
      </TextField>

      <Box>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.5 }}>
          <Typography variant="caption" color="text.secondary">
            {t('elements.options')}
          </Typography>
          <Button
            size="small"
            variant="outlined"
            onClick={() =>
              update({
                options: [...options, [t('elements.optionText'), `option_${options.length + 1}`]],
              })
            }
          >
            {t('elements.addOption')}
          </Button>
        </Stack>

        {options.length === 0 ? (
          <Typography variant="caption" color="text.secondary">
            {t('elements.noOptions')}
          </Typography>
        ) : (
          <Stack spacing={1}>
            {options.map((option, optionIndex) => {
              const setOption = (nextOption: DropdownOption) => {
                const nextOptions = options.map((item, i) => (i === optionIndex ? nextOption : item));
                const patch: ElementPatch = { options: nextOptions };
                // 改的是默认项时，默认值跟着同步
                if (element.defaultValue === option[1]) {
                  patch.defaultValue = nextOption[1];
                }
                update(patch);
              };

              const removeOption = () => {
                const nextOptions = options.filter((_, i) => i !== optionIndex);
                const nextDefault =
                  element.defaultValue === option[1] ? nextOptions[0]?.[1] || '' : element.defaultValue;
                update({ options: nextOptions, defaultValue: nextDefault });
              };

              return (
                <Stack key={optionIndex} direction="row" spacing={0.5} alignItems="center">
                  <TextField
                    placeholder={t('elements.optionText')}
                    value={option[0]}
                    onChange={(event) => setOption([event.target.value, option[1]])}
                    sx={{ flex: 1 }}
                  />
                  <TextField
                    placeholder={t('elements.optionValue')}
                    value={option[1]}
                    onChange={(event) => setOption([option[0], event.target.value])}
                    sx={{ flex: 1 }}
                  />
                  <Tooltip title={t('elements.delete')}>
                    <IconButton size="small" color="error" onClick={removeOption}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              );
            })}
          </Stack>
        )}
      </Box>
    </Stack>
  );
}

interface ElementListProps {
  elements: BlockElement[];
  onAdd: (type: ElementType) => void;
  onChange: (index: number, patch: ElementPatch) => void;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
}

function ElementList({ elements, onAdd, onChange, onMove, onRemove }: ElementListProps) {
  const { t } = useLanguage();
  const [expandedId, setExpandedId] = useState<number | null>(null);

  if (elements.length === 0) {
    return (
      <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {t('designer.elementsTitle')}
          </Typography>
          <AddElementMenu onAdd={onAdd} />
        </Stack>
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', py: 4 }}>
          <Typography variant="body2" color="text.secondary">
            {t('designer.empty')}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
            {t('designer.emptyHint')}
          </Typography>
        </Box>
      </Paper>
    );
  }

  return (
    <Paper sx={{ p: 2, display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {t('designer.elementsTitle')}
        </Typography>
        <AddElementMenu onAdd={onAdd} />
      </Stack>

      <Box sx={{ flex: 1, overflowY: 'auto', pr: 0.5 }}>
        <Stack spacing={1}>
          {elements.map((element, index) => (
            <Accordion
              key={`${element.id}-${index}`}
              expanded={expandedId === element.id}
              onChange={() => setExpandedId(expandedId === element.id ? null : element.id)}
              disableGutters
              elevation={0}
              sx={{ border: '1px solid', borderColor: 'divider', '&:before': { display: 'none' } }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ minHeight: 44, '& .MuiAccordionSummary-content': { my: 0.5 } }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: TYPE_COLORS[element.type], flexShrink: 0 }} />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {t(`elementTypes.${element.type}`)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {element.type === 'label' ? element.text : element.name}
                  </Typography>

                  <Stack direction="row" spacing={0} onClick={(event) => event.stopPropagation()} sx={{ ml: 'auto' }}>
                    <Tooltip title={t('elements.moveUp')}>
                      <span>
                        <IconButton size="small" disabled={index === 0} onClick={() => onMove(index, index - 1)}>
                          <ArrowUpwardIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title={t('elements.moveDown')}>
                      <span>
                        <IconButton
                          size="small"
                          disabled={index === elements.length - 1}
                          onClick={() => onMove(index, index + 1)}
                        >
                          <ArrowDownwardIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                    <Tooltip title={t('elements.delete')}>
                      <IconButton size="small" color="error" onClick={() => onRemove(index)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Stack>
              </AccordionSummary>

              <AccordionDetails sx={{ pt: 0, pb: 2 }}>
                <ElementEditor element={element} index={index} elements={elements} onChange={onChange} />
              </AccordionDetails>
            </Accordion>
          ))}
        </Stack>
      </Box>
    </Paper>
  );
}

export default ElementList;
