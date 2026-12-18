import { createTheme, type Theme } from '@mui/material/styles';

export const buildTheme = (darkMode: boolean): Theme =>
  createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: { main: '#3b82f6' },
      background: {
        default: darkMode ? '#121212' : '#f3f4f6',
        paper: darkMode ? '#1e1e1e' : '#ffffff',
      },
    },
    shape: { borderRadius: 4 },
    components: {
      MuiPaper: {
        defaultProps: { elevation: 1 },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { textTransform: 'none' } },
      },
      MuiTextField: {
        defaultProps: { size: 'small' },
      },
    },
  });

// 读取保存的深浅色设置
export const readDarkMode = (): boolean => {
  try {
    return localStorage.getItem('extendustry-dark-mode') === 'true';
  } catch (error) {
    console.error('Failed to read dark mode:', error);
    return false;
  }
};

export const saveDarkMode = (darkMode: boolean): void => {
  try {
    localStorage.setItem('extendustry-dark-mode', String(darkMode));
  } catch (error) {
    console.error('Failed to save dark mode:', error);
  }
};
