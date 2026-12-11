import { createTheme } from '@mui/material/styles';

/**
 * FlashEra MUI Theme
 * - CssBaseline NOT used — Bootstrap + Tailwind handle resets.
 * - Tailwind = primary layout/utility layer
 * - MUI = component layer (buttons, dialogs, inputs, menus, etc.)
 */
const flasheraTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0A0E17',
      paper:   '#16222F',
    },
    primary: {
      main:         '#F3CA20',   // Thunder Yellow
      contrastText: '#0A0E17',
    },
    secondary: {
      main:         '#364352',   // Visible border-hover gray (was #1C2A3A — near-invisible)
      contrastText: '#F7F8FA',
    },
    error:   { main: '#EF4444' },
    warning: { main: '#F59E0B' },
    success: { main: '#22C55E' },
    info:    { main: '#3B82F6' },
    text: {
      primary:   '#F7F8FA',
      secondary: '#98A2B3',
      disabled:  '#667085',
    },
    divider: '#26313D',
  },

  typography: {
    fontFamily: "'Inter', sans-serif",
    h1: { fontSize: '3rem',    fontWeight: 700, lineHeight: 1.2  },  // 48px
    h2: { fontSize: '2.25rem', fontWeight: 700, lineHeight: 1.25 },  // 36px
    h3: { fontSize: '1.75rem', fontWeight: 600, lineHeight: 1.3  },  // 28px
    h4: { fontSize: '1.5rem',  fontWeight: 600, lineHeight: 1.35 },  // 24px
    h5: { fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.4  },  // 20px
    h6: { fontSize: '1.125rem',fontWeight: 600, lineHeight: 1.5  },  // 18px
    body1:   { fontSize: '0.9375rem', fontWeight: 400, lineHeight: 1.6  }, // 15px
    body2:   { fontSize: '0.875rem',  fontWeight: 400, lineHeight: 1.57 }, // 14px
    caption: { fontSize: '0.75rem',   fontWeight: 400, color: '#98A2B3' }, // 12px
    overline:{ fontSize: '0.6875rem', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }, // 11px
    button:  { textTransform: 'none', fontWeight: 600, fontSize: '0.875rem' },
  },

  shape: { borderRadius: 10 },

  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 },
        containedPrimary: {
          backgroundColor: '#F3CA20',
          color: '#0A0E17',
          '&:hover': { backgroundColor: '#d6b01a' },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#16222F',
          border: '1px solid #26313D',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: '#16222F',
          backgroundImage: 'none',
          border: '1px solid #26313D',
          borderRadius: 12,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          color: '#F7F8FA',
          fontWeight: 700,
          fontSize: '1.125rem',
          borderBottom: '1px solid #26313D',
          padding: '16px 24px',
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: { root: { padding: '20px 24px' } },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: { padding: '12px 24px 16px', borderTop: '1px solid #26313D', gap: 8 },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small', fullWidth: true },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: '#0D1929',
          borderRadius: 8,
          '& fieldset': { borderColor: '#26313D' },
          '&:hover fieldset': { borderColor: '#98A2B3' },
          '&.Mui-focused fieldset': { borderColor: '#F3CA20' },
        },
        input: {
          color: '#F7F8FA',
          '&::placeholder': { color: '#667085', opacity: 1 },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { color: '#98A2B3', '&.Mui-focused': { color: '#F3CA20' } },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: { color: '#98A2B3', '&.Mui-error': { color: '#EF4444' } },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1C2A3A',
          border: '1px solid #26313D',
          borderRadius: 10,
          boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          color: '#F7F8FA',
          fontSize: '0.875rem',
          borderRadius: 6,
          margin: '2px 6px',
          padding: '8px 12px',
          '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
          '&.Mui-selected': {
            backgroundColor: 'rgba(243,202,32,0.12)',
            '&:hover': { backgroundColor: 'rgba(243,202,32,0.18)' },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 500, fontSize: '0.75rem', borderRadius: 6 },
        colorDefault: { backgroundColor: 'rgba(255,255,255,0.08)', color: '#98A2B3' },
      },
    },
    MuiTooltip: {
      defaultProps: { arrow: true },
      styleOverrides: {
        tooltip: {
          backgroundColor: '#1C2A3A',
          border: '1px solid #26313D',
          color: '#F7F8FA',
          fontSize: '0.75rem',
          borderRadius: 6,
          padding: '6px 10px',
        },
        arrow: { color: '#1C2A3A' },
      },
    },
    MuiTabs: {
      styleOverrides: { indicator: { backgroundColor: '#F3CA20' } },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          color: '#98A2B3',
          '&.Mui-selected': { color: '#F3CA20', fontWeight: 600 },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 8, fontSize: '0.875rem' },
        standardSuccess: { backgroundColor:'rgba(34,197,94,0.12)', color:'#22C55E', border:'1px solid rgba(34,197,94,0.25)' },
        standardError:   { backgroundColor:'rgba(239,68,68,0.12)',  color:'#EF4444', border:'1px solid rgba(239,68,68,0.25)' },
        standardWarning: { backgroundColor:'rgba(245,158,11,0.12)', color:'#F59E0B', border:'1px solid rgba(245,158,11,0.25)' },
        standardInfo:    { backgroundColor:'rgba(59,130,246,0.12)', color:'#3B82F6', border:'1px solid rgba(59,130,246,0.25)' },
      },
    },
    MuiCircularProgress: {
      defaultProps: { size: 20, thickness: 4 },
      styleOverrides: { colorPrimary: { color: '#F3CA20' } },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 4, backgroundColor: '#26313D', height: 6 },
        barColorPrimary: { backgroundColor: '#F3CA20' },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: '#1C2A3A',
          '&::after': { background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.04), transparent)' },
        },
      },
    },
    MuiDivider: { styleOverrides: { root: { borderColor: '#26313D' } } },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': {
            color: '#F3CA20',
            '& + .MuiSwitch-track': { backgroundColor: 'rgba(243,202,32,0.4)' },
          },
        },
        track: { backgroundColor: '#26313D' },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: '#1C2A3A',
            color: '#98A2B3',
            fontWeight: 600,
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            borderBottom: '1px solid #26313D',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: { color: '#F7F8FA', borderColor: '#26313D', fontSize: '0.875rem' },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: { '&:hover': { backgroundColor: 'rgba(255,255,255,0.03)' } },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(243,202,32,0.15)',
          color: '#F3CA20',
          fontWeight: 700,
          border: '1px solid rgba(243,202,32,0.3)',
        },
      },
    },
  },
});

export default flasheraTheme;
