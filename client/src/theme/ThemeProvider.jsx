import React from 'react';
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import flasheraTheme from './flasheraTheme';

/**
 * FlashEra ThemeProvider
 *
 * StyledEngineProvider injectFirst ensures MUI/Emotion styles are injected
 * BEFORE Tailwind and Bootstrap in the document <head>.
 * This means Tailwind utility classes win on any specificity conflict.
 *
 * CssBaseline is intentionally NOT included - Bootstrap and Tailwind
 * already handle all global CSS resets.
 */
export default function FlasheraThemeProvider({ children }) {
  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={flasheraTheme}>
        {children}
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
