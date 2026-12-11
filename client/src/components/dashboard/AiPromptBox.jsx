import React, { useState } from 'react';
import { Paper, InputBase, IconButton, CircularProgress, Fade, Typography } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import KeyboardReturnIcon from '@mui/icons-material/KeyboardReturn';
import { useAi } from '../../hooks/useAi';
import { AiTasksDialog } from '../ai/AiResultDialog';
import api from '../../services/api';

export default function DashboardAiPromptBox({ onSuccess }) {
  const [prompt, setPrompt] = useState('');
  const ai = useAi();

  const [aiTasksDialog, setAiTasksDialog] = useState({ open: false, tasks: [] });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || ai.isLoading) return;
    
    try {
      const res = await ai.request('extractTasks', { content: prompt });
      if (res && res.tasks && res.tasks.length > 0) {
        setAiTasksDialog({ open: true, tasks: res.tasks });
      } else {
        ai.setError("No tasks could be extracted from your input.");
      }
    } catch (err) {
      // ai hook handles error
    }
  };

  const handleAddTasks = async (tasksToAdd) => {
    try {
      let count = 0;
      for (const task of tasksToAdd) {
        await api.post('/tasks', { title: task.title || task, status: 'TODO', priority: task.priority || 'medium' });
        count++;
      }
      alert(`Successfully added ${count} tasks!`);
      setPrompt('');
      if (onSuccess) onSuccess();
    } catch (err) {
      ai.setError("Failed to add tasks.");
    }
  };

  return (
    <>
      <Paper
        component="form"
        onSubmit={handleSubmit}
        sx={{
          p: '2px 4px',
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          height: 56,
          bgcolor: '#16222F',
          border: '1px solid',
          borderColor: ai.error ? 'error.main' : '#26313D',
          borderRadius: '12px',
          mb: ai.error ? 1 : 4,
          transition: 'border-color 150ms ease-out',
          '&:focus-within': {
            borderColor: ai.error ? 'error.main' : '#F3CA20',
          },
        }}
        elevation={0}
      >
        <IconButton sx={{ p: '10px', color: '#8B5CF6' }} aria-label="ai">
          <AutoAwesomeIcon size={16} />
        </IconButton>
        <InputBase
          sx={{ ml: 1, flex: 1, color: 'text.primary', typography: 'body2' }}
          placeholder="What would you like to focus on today? (e.g. Call John tomorrow)"
          inputProps={{ 'aria-label': 'ai prompt' }}
          value={prompt}
          onChange={(e) => { setPrompt(e.target.value); ai.setError(null); }}
          disabled={ai.isLoading}
        />
        {ai.isLoading ? (
          <IconButton sx={{ p: '10px' }} disabled>
            <CircularProgress size={18} sx={{ color: '#F3CA20' }} />
          </IconButton>
        ) : (
          <IconButton 
            type="submit" 
            sx={{ p: '10px', color: 'text.secondary' }} 
            aria-label="submit"
            disabled={!prompt.trim()}
          >
            <KeyboardReturnIcon size={18} />
          </IconButton>
        )}
      </Paper>

      <Fade in={Boolean(ai.error)}>
        <Typography color="error" variant="caption" sx={{ ml: 2, mb: 3, display: 'block' }}>
          {ai.error}
        </Typography>
      </Fade>
      <AiTasksDialog
        open={aiTasksDialog.open}
        onClose={() => setAiTasksDialog({ ...aiTasksDialog, open: false })}
        onAddTasks={handleAddTasks}
        tasks={aiTasksDialog.tasks}
      />
    </>
  );
}

