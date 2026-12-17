import React, { useState, useEffect, useMemo } from 'react';
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import { getFlasheraTheme } from './flasheraTheme';

/**
 * FlashEra Dynamic ThemeProvider
 * Observes data-theme changes on documentElement and supplies
 * the corresponding Light or Dark MUI theme to all child components.
 */
export default function FlasheraThemeProvider({ children }) {
  const [mode, setMode] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
    const stored = localStorage.getItem('flashera-theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return 'dark';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateModeFromDom = () => {
      const current = document.documentElement.getAttribute('data-theme');
      if (current === 'light' || current === 'dark') {
        setMode(current);
      } else {
        const stored = localStorage.getItem('flashera-theme');
        if (stored === 'light' || stored === 'dark') {
          setMode(stored);
        }
      }
    };

    updateModeFromDom();

    const observer = new MutationObserver(() => {
      updateModeFromDom();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    window.addEventListener('storage', updateModeFromDom);

    return () => {
      observer.disconnect();
      window.removeEventListener('storage', updateModeFromDom);
    };
  }, []);

  const theme = useMemo(() => getFlasheraTheme(mode === 'light' ? 'light' : 'dark'), [mode]);

  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
