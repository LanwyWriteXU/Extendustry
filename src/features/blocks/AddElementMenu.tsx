import { useState } from 'react';
import { Button, Menu, MenuItem } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useLanguage } from '../../shared/i18n/LanguageContext';
import { ADDABLE_ELEMENT_TYPES } from './blockTypes';
import type { ElementType } from '../project/types';

interface AddElementMenuProps {
  onAdd: (type: ElementType) => void;
  fullWidth?: boolean;
}

function AddElementMenu({ onAdd, fullWidth = false }: AddElementMenuProps) {
  const { t } = useLanguage();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleAdd = (type: ElementType) => {
    setAnchorEl(null);
    onAdd(type);
  };

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        startIcon={<AddIcon />}
        onClick={(event) => setAnchorEl(event.currentTarget)}
        sx={fullWidth ? { width: '100%' } : undefined}
      >
        {t('designer.addElement')}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      >
        {ADDABLE_ELEMENT_TYPES.map((type) => (
          <MenuItem key={type} onClick={() => handleAdd(type)} sx={{ py: 1 }}>
            {t(`elementTypes.${type}`)}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

export default AddElementMenu;
