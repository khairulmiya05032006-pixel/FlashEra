import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, Tooltip, Typography, Box, Checkbox, FormControlLabel } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

export function AiResultDialog({ open, onClose, onInsert, resultText, title = "AI Result" }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(resultText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth sx={{ zIndex: 10001 }}>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {title}
        <Tooltip title={copied ? "Copied!" : "Copy to clipboard"}>
          <IconButton onClick={handleCopy} size="small">
            <ContentCopyIcon fontSize="small" color={copied ? "success" : "inherit"} />
          </IconButton>
        </Tooltip>
      </DialogTitle>
      <DialogContent dividers>
        <Typography variant="body1" component="div" sx={{ whiteSpace: 'pre-wrap', color: 'text.secondary' }}>
          {resultText}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">Close</Button>
        <Button onClick={() => { onInsert(resultText); onClose(); }} color="primary" variant="contained">
          Insert
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function AiTasksDialog({ open, onClose, onAddTasks, tasks = [] }) {
  const [selected, setSelected] = useState(tasks.map((_, i) => i)); // all selected by default

  // Reset selected when tasks change
  React.useEffect(() => {
    if (open) setSelected(tasks.map((_, i) => i));
  }, [open, tasks]);

  const toggleTask = (index) => {
    setSelected(prev => prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]);
  };

  const handleAdd = () => {
    const tasksToAdd = selected.map(i => tasks[i]);
    onAddTasks(tasksToAdd);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth sx={{ zIndex: 10001 }}>
      <DialogTitle>Extracted Tasks</DialogTitle>
      <DialogContent dividers>
        {tasks.length === 0 ? (
          <Typography color="text.secondary">No tasks found.</Typography>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {tasks.map((task, i) => (
              <FormControlLabel
                key={i}
                control={<Checkbox checked={selected.includes(i)} onChange={() => toggleTask(i)} color="primary" />}
                label={task.title || task}
              />
            ))}
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">Close</Button>
        <Button onClick={handleAdd} color="primary" variant="contained" disabled={selected.length === 0}>
          Add {selected.length} Selected Task{selected.length !== 1 ? 's' : ''}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
