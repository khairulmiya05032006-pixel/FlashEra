import React from 'react';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import flasheraTheme from './flasheraTheme';

/**
 * FlashEra ThemeProvider
 *
 * Wraps the app in MUI theme context.
 * CssBaseline is intentionally NOT included — Bootstrap and Tailwind
 * handle all global resets. Enabling it would conflict with both.
 */
export default function FlasheraThemeProvider({ children }) {
  return (
    <MuiThemeProvider theme={flasheraTheme}>
      {children}
    </MuiThemeProvider>
  );
}
