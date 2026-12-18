import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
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

type Severity = 'success' | 'error';

interface FeedbackContextValue {
  notifySuccess: (message: string) => void;
  notifyError: (message: string) => void;
  confirm: (title: string, message: string) => Promise<boolean>;
}

interface SnackbarState {
  message: string;
  severity: Severity;
}

interface ConfirmState {
  title: string;
  message: string;
  resolve: (result: boolean) => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export const FeedbackProvider = ({ children }: { children: ReactNode }) => {
  const { t } = useLanguage();
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const notifySuccess = useCallback((message: string) => {
    setSnackbar({ message, severity: 'success' });
  }, []);

  const notifyError = useCallback((message: string) => {
    setSnackbar({ message, severity: 'error' });
  }, []);

  // 返回 Promise<boolean>，用 await 获取用户选择
  const confirm = useCallback((title: string, message: string) => {
    return new Promise<boolean>((resolve) => {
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

  const handleSnackbarClose = (_event: unknown, reason: string) => {
    if (reason === 'clickaway') return;
    setSnackbar(null);
  };

  const value: FeedbackContextValue = { notifySuccess, notifyError, confirm };

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      <Snackbar
        open={Boolean(snackbar)}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert severity={snackbar?.severity || 'info'} onClose={() => setSnackbar(null)} variant="filled">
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

export const useFeedback = (): FeedbackContextValue => {
  const context = useContext(FeedbackContext);
  if (!context) throw new Error('useFeedback must be used within FeedbackProvider');
  return context;
};
