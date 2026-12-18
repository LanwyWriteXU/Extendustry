import React, { useState } from 'react';
import { Button, Menu, MenuItem, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useLanguage } from '../../shared/i18n/LanguageContext';
import { ADDABLE_ELEMENT_TYPES } from './blockTypes';

function AddElementMenu({ onAdd, fullWidth = false }) {
  const { t } = useLanguage();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleAdd = (type) => {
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
