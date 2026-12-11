import React from 'react';
import { Paper, Typography, Checkbox, Chip, Box, Divider, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import CheckIcon from '@mui/icons-material/Check';
import api from '../../services/api';

const priorityColors = {
  HIGH: { bg: '#3a1d1d', text: '#EF4444' },
  MEDIUM: { bg: '#3a2d0f', text: '#F59E0B' },
  LOW: { bg: '#14251c', text: '#22C55E' }
};

export default function PrioritiesCard({ tasks, onTaskComplete }) {
  // Sort tasks: overdue first, then dueDate, then priority, then created.
  const sortedTasks = [...tasks].sort((a, b) => {
    // Overdue logic (if dueDate exists and is past)
    const now = new Date();
    const aDue = a.dueDate ? new Date(a.dueDate) : null;
    const bDue = b.dueDate ? new Date(b.dueDate) : null;
    
    const aOverdue = aDue && aDue < now;
    const bOverdue = bDue && bDue < now;
    
    if (aOverdue && !bOverdue) return -1;
    if (!aOverdue && bOverdue) return 1;
    
    // Sort by due date
    if (aDue && bDue) return aDue - bDue;
    if (aDue && !bDue) return -1;
    if (!aDue && bDue) return 1;
    
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const displayTasks = sortedTasks.slice(0, 5);
  const overflow = sortedTasks.length - 5;

  const handleComplete = async (taskId) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: 'DONE' });
      onTaskComplete(taskId);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Paper
      variant="outlined"
      sx={{
        bgcolor: '#16222F',
        borderColor: '#26313D',
        borderRadius: '16px',
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      <Typography variant="h6" sx={{ fontSize: '18px', fontWeight: 600, color: 'text.primary' }}>
        Today's Priorities
      </Typography>
      <Divider sx={{ borderColor: '#26313D', my: 2 }} />
      
      {sortedTasks.length === 0 ? (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={6} flex={1}>
          <CheckIcon sx={{ fontSize: 32, color: '#667085' }} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2, mb: 3 }}>
            No tasks for today. Nice work.
          </Typography>
          <Button component={Link} to="/tasks" variant="contained" color="primary">
            New Task
          </Button>
        </Box>
      ) : (
        <Box display="flex" flexDirection="column" flex={1}>
          {displayTasks.map(task => {
            const due = task.dueDate ? new Date(task.dueDate) : null;
            const isOverdue = due && due < new Date();
            const priority = task.priority || 'MEDIUM'; 
            const pColors = priorityColors[priority] || priorityColors.MEDIUM;

            return (
              <Box 
                key={task._id} 
                sx={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  minHeight: 64,
                  p: 1,
                  borderRadius: 1,
                  transition: 'background 150ms ease-out',
                  '&:hover': { bgcolor: '#1C2A3A' }
                }}
              >
                <Checkbox 
                  size="small" 
                  color="primary"
                  onChange={() => handleComplete(task._id)}
                  sx={{ mt: -0.5 }}
                />
                <Box sx={{ flex: 1, ml: 1 }}>
                  <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.primary', fontSize: '15px' }}>
                    {task.title}
                  </Typography>
                  {due && (
                    <Typography 
                      variant="body2" 
                      sx={{ 
                        color: isOverdue ? '#EF4444' : 'text.secondary', 
                        mt: 0.5, 
                        fontSize: '14px' 
                      }}
                    >
                      {isOverdue ? 'Overdue • ' : 'Due '}{due.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Typography>
                  )}
                </Box>
                <Chip 
                  label={priority} 
                  size="small"
                  aria-label={`${priority} priority`}
                  sx={{ 
                    bgcolor: pColors.bg, 
                    color: pColors.text,
                    fontWeight: 600,
                    fontSize: '11px',
                    height: 24,
                    ml: 2
                  }} 
                />
              </Box>
            );
          })}
          
          <Box sx={{ mt: 'auto', pt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {overflow > 0 && (
              <Typography 
                component={Link} 
                to="/tasks"
                variant="body2" 
                sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
              >
                + {overflow} more {overflow === 1 ? 'task' : 'tasks'}
              </Typography>
            )}
            <Button 
              component={Link}
              to="/tasks"
              sx={{ color: 'primary.main', textTransform: 'none', fontWeight: 500, ml: 'auto' }}
            >
              View all
            </Button>
          </Box>
        </Box>
      )}
    </Paper>
  );
}
