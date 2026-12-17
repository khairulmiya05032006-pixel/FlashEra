import { createTheme } from '@mui/material/styles';

/*
 * FlashEra MUI Theme — Dynamic Light / Dark Theme Factory
 * Uses concrete hex values in palette so MUI colorManipulator (alpha, lighten, darken)
 * functions execute without errors, while adhering to the FlashEra canonical design tokens.
 */
export const getFlasheraTheme = (mode = 'dark') => {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode: isDark ? 'dark' : 'light',
      primary: {
        main:         '#E85002',   // FlashEra Brand Orange
        contrastText: '#FFFFFF',   // Readable white text on brand orange
      },
      secondary: {
        main:         isDark ? '#A7A7A7' : '#62625E',
        contrastText: '#FFFFFF',
      },
      background: {
        default: isDark ? '#0D0D0D' : '#F7F7F5',
        paper:   isDark ? '#161616' : '#FFFFFF',
      },
      text: {
        primary:   isDark ? '#F9F9F9' : '#1D1D1B',
        secondary: isDark ? '#A7A7A7' : '#62625E',
        disabled:  isDark ? '#646464' : '#898985',
      },
      divider: isDark ? '#333333' : '#E3E3DF',
      error:   { main: '#C62828' },
      warning: { main: '#A15C00' },
      success: { main: '#16803A' },
      info:    { main: '#3567A8' },
    },

    typography: {
      fontFamily: "'Inter', sans-serif",
      h1: { fontSize: '3rem',     fontWeight: 700, lineHeight: 1.2  },
      h2: { fontSize: '2.25rem',  fontWeight: 700, lineHeight: 1.25 },
      h3: { fontSize: '1.75rem',  fontWeight: 600, lineHeight: 1.3  },
      h4: { fontSize: '1.5rem',   fontWeight: 600, lineHeight: 1.35 },
      h5: { fontSize: '1.25rem',  fontWeight: 600, lineHeight: 1.4  },
      h6: { fontSize: '1.125rem', fontWeight: 600, lineHeight: 1.5  },
      body1:   { fontSize: '0.9375rem', fontWeight: 400, lineHeight: 1.6  },
      body2:   { fontSize: '0.875rem',  fontWeight: 400, lineHeight: 1.57 },
      caption: { fontSize: '0.75rem',   fontWeight: 400 },
      overline:{ fontSize: '0.6875rem', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' },
      button:  { textTransform: 'none', fontWeight: 600, fontSize: '0.875rem' },
    },

    shape: { borderRadius: 10 },

    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { 
            textTransform: 'none', 
            fontWeight: 600, 
            borderRadius: 8,
            transition: 'all 150ms ease',
          },
          containedPrimary: {
            backgroundColor: '#E85002',
            color: '#FFFFFF',
            '&:hover': { backgroundColor: '#D94700' },
          },
          outlinedPrimary: {
            borderColor: isDark ? '#333333' : '#E3E3DF',
            color: '#E85002',
            '&:hover': { 
              borderColor: '#E85002', 
              backgroundColor: isDark ? 'rgba(232,80,2,0.15)' : '#FFF1E9' 
            },
          },
        },
      },

      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            color: isDark ? '#A7A7A7' : '#62625E',
            transition: 'all 150ms ease',
            '&:hover': { 
              backgroundColor: isDark ? '#1E2028' : '#F0F0ED',
              color: isDark ? '#F9F9F9' : '#1D1D1B',
            },
          },
        },
      },

      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: isDark ? '#161616' : '#FFFFFF',
            color: isDark ? '#F9F9F9' : '#1D1D1B',
            border: `1px solid ${isDark ? '#333333' : '#E3E3DF'}`,
            boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.40)' : '0 4px 14px rgba(0,0,0,0.05)',
          },
        },
      },

      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: isDark ? '#202020' : '#FFFFFF',
            backgroundImage: 'none',
            color: isDark ? '#F9F9F9' : '#1D1D1B',
            border: `1px solid ${isDark ? '#333333' : '#E3E3DF'}`,
            borderRadius: 14,
            boxShadow: isDark ? '0 16px 40px rgba(0,0,0,0.50)' : '0 16px 40px rgba(0,0,0,0.10)',
          },
        },
      },

      MuiDialogTitle: {
        styleOverrides: {
          root: {
            color: isDark ? '#F9F9F9' : '#1D1D1B',
            fontWeight: 700,
            fontSize: '1.125rem',
            borderBottom: `1px solid ${isDark ? '#333333' : '#E3E3DF'}`,
            padding: '16px 24px',
          },
        },
      },

      MuiDialogContent: {
        styleOverrides: { 
          root: { 
            padding: '20px 24px',
            color: isDark ? '#F9F9F9' : '#1D1D1B',
          } 
        },
      },

      MuiDialogActions: {
        styleOverrides: {
          root: {
            padding: '12px 24px 16px',
            borderTop: `1px solid ${isDark ? '#333333' : '#E3E3DF'}`,
            gap: 8,
          },
        },
      },

      MuiTextField: {
        defaultProps: { variant: 'outlined', size: 'small', fullWidth: true },
      },

      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? '#111217' : '#FFFFFF',
            borderRadius: 8,
            color: isDark ? '#F9F9F9' : '#1D1D1B',
            '& fieldset': { borderColor: isDark ? '#333333' : '#E3E3DF' },
            '&:hover fieldset': { borderColor: isDark ? '#444444' : '#D2D2CD' },
            '&.Mui-focused fieldset': { borderColor: '#E85002' },
          },
          input: {
            color: isDark ? '#F9F9F9' : '#1D1D1B',
            '&::placeholder': { color: isDark ? '#646464' : '#898985', opacity: 1 },
          },
        },
      },

      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: isDark ? '#646464' : '#898985',
            '&.Mui-focused': { color: '#E85002' },
          },
        },
      },

      MuiFormHelperText: {
        styleOverrides: {
          root: {
            color: isDark ? '#646464' : '#898985',
            '&.Mui-error': { color: '#C62828' },
          },
        },
      },

      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundColor: isDark ? '#202020' : '#FFFFFF',
            border: `1px solid ${isDark ? '#333333' : '#E3E3DF'}`,
            borderRadius: 10,
            boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.45)' : '0 8px 24px rgba(0,0,0,0.08)',
          },
        },
      },

      MuiMenuItem: {
        styleOverrides: {
          root: {
            color: isDark ? '#F9F9F9' : '#1D1D1B',
            fontSize: '0.875rem',
            borderRadius: 6,
            margin: '2px 6px',
            padding: '8px 12px',
            transition: 'all 150ms ease',
            '&:hover': { backgroundColor: isDark ? '#1E2028' : '#F0F0ED' },
            '&.Mui-selected': {
              backgroundColor: isDark ? 'rgba(232,80,2,0.15)' : '#FFF1E9',
              color: '#E85002',
              '&:hover': { backgroundColor: isDark ? 'rgba(232,80,2,0.20)' : '#FFE8DC' },
            },
          },
        },
      },

      MuiChip: {
        styleOverrides: {
          root: { fontWeight: 500, fontSize: '0.75rem', borderRadius: 6 },
          colorDefault: { 
            backgroundColor: isDark ? '#111217' : '#F2F2EF', 
            color: isDark ? '#A7A7A7' : '#62625E',
            border: `1px solid ${isDark ? '#333333' : '#E3E3DF'}`,
          },
        },
      },

      MuiTooltip: {
        defaultProps: { arrow: true },
        styleOverrides: {
          tooltip: {
            backgroundColor: isDark ? '#202020' : '#1D1D1B',
            border: `1px solid ${isDark ? '#333333' : '#D2D2CD'}`,
            color: '#FFFFFF',
            fontSize: '0.75rem',
            borderRadius: 6,
            padding: '6px 10px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          },
          arrow: { color: isDark ? '#202020' : '#1D1D1B' },
        },
      },

      MuiTabs: {
        styleOverrides: {
          indicator: { backgroundColor: '#E85002' },
        },
      },

      MuiTab: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 500,
            color: isDark ? '#A7A7A7' : '#62625E',
            transition: 'all 150ms ease',
            '&:hover': { color: isDark ? '#F9F9F9' : '#1D1D1B' },
            '&.Mui-selected': { color: '#E85002', fontWeight: 600 },
          },
        },
      },

      MuiAlert: {
        styleOverrides: {
          root: { 
            borderRadius: 8, 
            fontSize: '0.875rem',
            border: `1px solid ${isDark ? '#333333' : '#E3E3DF'}`,
          },
          standardSuccess: { 
            backgroundColor: isDark ? 'rgba(22,128,58,0.15)' : '#EAF7EE', 
            color: '#16803A', 
            border: '1px solid #16803A' 
          },
          standardError: { 
            backgroundColor: isDark ? 'rgba(198,40,40,0.15)' : '#FDECEC', 
            color: '#C62828', 
            border: '1px solid #C62828' 
          },
          standardWarning: { 
            backgroundColor: isDark ? 'rgba(161,92,0,0.15)' : '#FFF4DD', 
            color: '#A15C00', 
            border: '1px solid #A15C00' 
          },
          standardInfo: { 
            backgroundColor: isDark ? 'rgba(53,103,168,0.15)' : '#EDF4FC', 
            color: '#3567A8', 
            border: '1px solid #3567A8' 
          },
        },
      },

      MuiCircularProgress: {
        defaultProps: { size: 20, thickness: 4 },
        styleOverrides: { colorPrimary: { color: '#E85002' } },
      },

      MuiLinearProgress: {
        styleOverrides: {
          root: { 
            borderRadius: 4, 
            backgroundColor: isDark ? '#111217' : '#F2F2EF', 
            height: 6 
          },
          barColorPrimary: { backgroundColor: '#E85002' },
        },
      },

      MuiSkeleton: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? '#1E2028' : '#F0F0ED',
          },
        },
      },

      MuiDivider: {
        styleOverrides: { root: { borderColor: isDark ? '#333333' : '#E3E3DF' } },
      },

      MuiSwitch: {
        styleOverrides: {
          switchBase: {
            '&.Mui-checked': {
              color: '#E85002',
              '& + .MuiSwitch-track': { backgroundColor: '#E85002' },
            },
          },
          track: { backgroundColor: isDark ? '#333333' : '#D2D2CD' },
        },
      },

      MuiTableHead: {
        styleOverrides: {
          root: {
            '& .MuiTableCell-head': {
              backgroundColor: isDark ? '#111217' : '#F2F2EF',
              color: isDark ? '#A7A7A7' : '#62625E',
              fontWeight: 600,
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              borderBottom: `1px solid ${isDark ? '#333333' : '#E3E3DF'}`,
            },
          },
        },
      },

      MuiTableCell: {
        styleOverrides: {
          root: { 
            color: isDark ? '#F9F9F9' : '#1D1D1B', 
            borderColor: isDark ? '#333333' : '#E3E3DF', 
            fontSize: '0.875rem' 
          },
        },
      },

      MuiTableRow: {
        styleOverrides: {
          root: { '&:hover': { backgroundColor: isDark ? '#1E2028' : '#F0F0ED' } },
        },
      },

      MuiAvatar: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? 'rgba(232,80,2,0.15)' : '#FFF1E9',
            color: '#E85002',
            fontWeight: 700,
            border: '1px solid #E85002',
          },
        },
      },
    },
  });
};

const flasheraTheme = getFlasheraTheme('dark');
export default flasheraTheme;
