import React, { createContext, useCallback, useContext, useState } from 'react';
import {
  Snackbar,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import { useLanguage } from '../i18n/LanguageContext';

const FeedbackContext = createContext(null);

export const FeedbackProvider = ({ children }) => {
  const { t } = useLanguage();
  const [snackbar, setSnackbar] = useState(null);
  const [confirmState, setConfirmState] = useState(null);

  const notify = useCallback((message, severity = 'success') => {
    setSnackbar({ message, severity });
  }, []);

  const notifySuccess = useCallback((message) => notify(message, 'success'), [notify]);
  const notifyError = useCallback((message) => notify(message, 'error'), [notify]);

  // 返回 Promise<boolean>，用 await 获取用户选择
  const confirm = useCallback((title, message) => {
    return new Promise((resolve) => {
      setConfirmState({
        title,
        message,
        resolve: (result) => {
          setConfirmState(null);
          resolve(result);
        },
      });
    });
  }, []);

  const handleSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') return;
    setSnackbar(null);
  };

  return (
    <FeedbackContext.Provider value={{ notifySuccess, notifyError, confirm }}>
      {children}

      <Snackbar
        open={Boolean(snackbar)}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={snackbar?.severity || 'info'} onClose={handleSnackbarClose} variant="filled">
          {snackbar?.message}
        </Alert>
      </Snackbar>

      <Dialog open={Boolean(confirmState)} onClose={() => confirmState?.resolve(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{confirmState?.title}</DialogTitle>
        <DialogContent>
          <DialogContentText>{confirmState?.message}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => confirmState?.resolve(false)} color="inherit">
            {t('buttons.cancel')}
          </Button>
          <Button onClick={() => confirmState?.resolve(true)} variant="contained" autoFocus>
            {t('buttons.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
    </FeedbackContext.Provider>
  );
};

export const useFeedback = () => {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error('useFeedback must be used within FeedbackProvider');
  return context;
};
