import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  Typography, 
  Button, 
  Card, 
  CardContent, 
  CircularProgress, 
  Box, 
  Alert,
  List,
  ListItemButton,
  ListItemText,
  ListItem,
  Divider,
} from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CheckBoxOutlinedIcon from '@mui/icons-material/CheckBoxOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        setError('Failed to load dashboard data.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" height="24rem">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 4 }}>
        {error}
      </Alert>
    );
  }

  const taskTotal = (data.taskMetrics.TODO || 0) + (data.taskMetrics.IN_PROGRESS || 0) + (data.taskMetrics.DONE || 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary' }}>
            Dashboard
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Welcome back, {user?.name.split(' ')[0]}!
          </Typography>
        </div>
        <div className="flex gap-3">
          <Button 
            component={Link} 
            to="/tasks" 
            variant="contained" 
            color="inherit" 
            startIcon={<AddCircleOutlineIcon />}
            sx={{ bgcolor: 'grey.800', color: 'text.primary', '&:hover': { bgcolor: 'grey.700' } }}
          >
            New Task
          </Button>
          <Button 
            component={Link} 
            to="/notes" 
            variant="contained" 
            color="primary" 
            startIcon={<AddCircleOutlineIcon />}
          >
            New Note
          </Button>
        </div>
      </header>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card sx={{ bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider' }}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <div className="flex items-center justify-between text-gray-400 mb-3">
              <Typography variant="body2" fontWeight="medium">Total Tasks</Typography>
              <CheckBoxOutlinedIcon fontSize="small" />
            </div>
            <Typography variant="h4" fontWeight="bold" color="text.primary">
              {taskTotal}
            </Typography>
          </CardContent>
        </Card>
        
        <Card sx={{ bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider' }}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <div className="flex items-center justify-between mb-3" style={{ color: '#eab308' }}>
              <Typography variant="body2" fontWeight="medium">In Progress</Typography>
              <AccessTimeIcon fontSize="small" />
            </div>
            <Typography variant="h4" fontWeight="bold" color="text.primary">
              {data.taskMetrics.IN_PROGRESS || 0}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider' }}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <div className="flex items-center justify-between mb-3" style={{ color: '#4ade80' }}>
              <Typography variant="body2" fontWeight="medium">Completed</Typography>
              <CheckBoxOutlinedIcon fontSize="small" />
            </div>
            <Typography variant="h4" fontWeight="bold" color="text.primary">
              {data.taskMetrics.DONE || 0}
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider' }}>
          <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
            <div className="flex items-center justify-between text-gray-400 mb-3">
              <Typography variant="body2" fontWeight="medium">To Do</Typography>
              <CheckBoxOutlinedIcon fontSize="small" />
            </div>
            <Typography variant="h4" fontWeight="bold" color="text.primary">
              {data.taskMetrics.TODO || 0}
            </Typography>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Recent Notes */}
        <Card sx={{ bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', height: 384 }}>
          <div className="p-4 border-b border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <InsertDriveFileOutlinedIcon fontSize="small" color="primary" />
              <Typography variant="subtitle1" fontWeight="bold" color="text.primary">
                Recent Notes
              </Typography>
            </div>
            <Link to="/notes" className="text-xs text-brand-accent hover:underline font-medium">View All</Link>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {data.recentNotes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <InsertDriveFileOutlinedIcon sx={{ fontSize: 32, mb: 1, opacity: 0.5 }} />
                <Typography variant="body2">No notes found.</Typography>
              </div>
            ) : (
              <List disablePadding>
                {data.recentNotes.map((note, index) => (
                  <React.Fragment key={note._id}>
                    <ListItemButton 
                      component={Link} 
                      to={`/notes/${note._id}`}
                      sx={{ borderRadius: 1, mb: 0.5, '&:hover': { bgcolor: 'rgba(255,255,255,0.04)' } }}
                    >
                      <ListItemText 
                        primary={note.title} 
                        secondary={`Updated ${new Date(note.updatedAt).toLocaleDateString()}`}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 'medium', color: 'text.primary', noWrap: true }}
                        secondaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                      />
                    </ListItemButton>
                    {index < data.recentNotes.length - 1 && <Divider component="li" sx={{ my: 0.5, borderColor: 'divider' }} />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </div>
        </Card>

        {/* Upcoming Events */}
        <Card sx={{ bgcolor: 'grey.900', border: '1px solid', borderColor: 'divider', display: 'flex', flexDirection: 'column', height: 384 }}>
          <div className="p-4 border-b border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarMonthOutlinedIcon fontSize="small" sx={{ color: '#60a5fa' }} />
              <Typography variant="subtitle1" fontWeight="bold" color="text.primary">
                Upcoming Events
              </Typography>
            </div>
            <Link to="/calendar" className="text-xs text-blue-400 hover:underline font-medium">Full Calendar</Link>
          </div>
          <div className="flex-1 overflow-y-auto p-2">
            {data.upcomingEvents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <CalendarMonthOutlinedIcon sx={{ fontSize: 32, mb: 1, opacity: 0.5 }} />
                <Typography variant="body2">No upcoming events.</Typography>
              </div>
            ) : (
              <List disablePadding>
                {data.upcomingEvents.map((event, index) => (
                  <React.Fragment key={event._id}>
                    <ListItem sx={{ px: 2, py: 1.5, gap: 2 }}>
                      <div className="flex flex-col items-center justify-center bg-gray-800 rounded px-3 py-1 min-w-[60px] text-center border border-gray-700">
                        <Typography variant="caption" sx={{ color: 'text.secondary', textTransform: 'uppercase', lineHeight: 1 }}>
                          {new Date(event.startDate).toLocaleString('default', { month: 'short' })}
                        </Typography>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'text.primary', lineHeight: 1, mt: 0.5 }}>
                          {new Date(event.startDate).getDate()}
                        </Typography>
                      </div>
                      <ListItemText 
                        primary={event.title} 
                        secondary={event.isAllDay 
                          ? 'All Day' 
                          : new Date(event.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        }
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 'medium', color: 'text.primary', noWrap: true }}
                        secondaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                      />
                    </ListItem>
                    {index < data.upcomingEvents.length - 1 && <Divider component="li" sx={{ my: 0.5, borderColor: 'divider' }} />}
                  </React.Fragment>
                ))}
              </List>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
