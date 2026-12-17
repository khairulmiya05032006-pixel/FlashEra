import React from 'react';
import { Typography } from '@mui/material';

export default function SectionHeader({ children }) {
  return (
    <Typography 
      variant="overline" 
      sx={{
        display: 'block',
        fontSize: '11px',
        fontWeight: 600,
        letterSpacing: '0.5px',
        textTransform: 'uppercase',
        color: 'text.secondary',
        mb: 1.5,
      }}
    >
      {children}
    </Typography>
  );
}
