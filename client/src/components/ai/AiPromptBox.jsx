import React, { useState } from 'react';
import { Box, InputBase, IconButton, CircularProgress, Typography, Fade } from '@mui/material';
import { Send, Close, AutoAwesome } from '@mui/icons-material';

export default function AiPromptBox({ onSubmit, isLoading, error, placeholder = "Ask AI to summarize, improve, or extract tasks..." }) {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (prompt.trim() && !isLoading) {
      onSubmit(prompt.trim());
    }
  };

  const handleClear = () => {
    setPrompt('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <Box sx={{ width: '100%', mb: 2 }}>
      <Box 
        component="form" 
        onSubmit={handleSubmit}
        sx={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'background.paper',
          border: '1px solid',
          borderColor: error ? 'error.main' : 'divider',
          borderRadius: 2,
          px: 2,
          py: 0.5,
          boxShadow: 1,
          transition: 'border-color 0.2s',
          '&:focus-within': {
            borderColor: error ? 'error.main' : 'primary.main',
          }
        }}
      >
        <AutoAwesome sx={{ color: 'primary.main', mr: 1, fontSize: 20 }} />
        <InputBase
          sx={{ ml: 1, flex: 1 }}
          placeholder={placeholder}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          multiline
          maxRows={4}
          disabled={isLoading}
        />
        {prompt && (
          <IconButton sx={{ p: '10px' }} aria-label="clear" onClick={handleClear} disabled={isLoading} size="small">
            <Close fontSize="small" />
          </IconButton>
        )}
        <Box sx={{ position: 'relative' }}>
          <IconButton 
            type="submit" 
            sx={{ p: '10px', color: prompt.trim() ? 'primary.main' : 'text.disabled' }} 
            disabled={!prompt.trim() || isLoading}
          >
            <Send fontSize="small" />
          </IconButton>
          {isLoading && (
            <CircularProgress
              size={24}
              sx={{
                color: 'primary.main',
                position: 'absolute',
                top: '50%',
                left: '50%',
                marginTop: '-12px',
                marginLeft: '-12px',
              }}
            />
          )}
        </Box>
      </Box>
      
      <Fade in={Boolean(error)}>
        <Typography color="error" variant="caption" sx={{ mt: 0.5, ml: 1, display: 'block' }}>
          {error}
        </Typography>
      </Fade>
    </Box>
  );
}
