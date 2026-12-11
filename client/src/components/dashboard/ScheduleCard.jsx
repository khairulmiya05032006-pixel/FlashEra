import React from 'react';
import { Paper, Typography, Box, Button } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';

export default function ScheduleCard({ events }) {
  const navigate = useNavigate();
  const now = new Date();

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
        Today's Schedule
      </Typography>
      <Box sx={{ height: '1px', bgcolor: '#26313D', my: 2 }} />

      {events.length === 0 ? (
        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={6} flex={1}>
          <CalendarTodayIcon sx={{ fontSize: 32, color: '#667085' }} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2, mb: 3 }}>
            No events scheduled today.
          </Typography>
          <Button component={Link} to="/calendar" variant="contained" color="primary">
            New Meeting
          </Button>
        </Box>
      ) : (
        <Box display="flex" flexDirection="column" flex={1}>
          <Box sx={{ position: 'relative', pl: '64px' }}>
            <Box sx={{ position: 'absolute', left: '55px', top: '16px', bottom: '16px', width: '2px', bgcolor: '#26313D' }} />
            
            {events.map((event, idx) => {
              const start = new Date(event.startDate);
              const end = new Date(event.endDate || event.startDate);
              const isPast = end < now;
              const isLive = start <= now && now <= end;
              
              const timeStr = event.isAllDay ? 'All Day' : start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              
              return (
                <Box 
                  key={event._id}
                  onClick={() => navigate(event.meetingCode ? `/meetings/${event.meetingCode}` : '/calendar')}
                  sx={{
                    position: 'relative',
                    minHeight: 64,
                    p: 1.5,
                    ml: 1,
                    borderRadius: 1,
                    cursor: 'pointer',
                    transition: 'background 150ms ease-out',
                    '&:hover': { bgcolor: '#1C2A3A' },
                    opacity: isPast ? 0.5 : 1
                  }}
                >
                  <Typography 
                    variant="body2" 
                    sx={{ position: 'absolute', left: '-58px', top: '16px', width: '48px', textAlign: 'right', color: 'text.secondary', fontFamily: 'monospace' }}
                  >
                    {timeStr}
                  </Typography>
                  
                  <Box 
                    sx={{
                      position: 'absolute',
                      left: '-10px',
                      top: '20px',
                      width: '6px',
                      height: '6px',
                      borderRadius: '50%',
                      bgcolor: isPast ? '#667085' : '#F3CA20',
                      animation: isLive ? 'pulse 2s linear infinite' : 'none',
                      '@keyframes pulse': {
                        '0%': { transform: 'scale(1)', opacity: 1 },
                        '50%': { transform: 'scale(1.5)', opacity: 0.5 },
                        '100%': { transform: 'scale(1)', opacity: 1 }
                      }
                    }}
                  />
                  
                  <Typography variant="body1" sx={{ fontWeight: isLive ? 600 : 500, color: 'text.primary', fontSize: '15px' }}>
                    {event.title}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '14px', mt: 0.5 }}>
                    {event.type || 'Event'} {event.location ? `• ${event.location}` : ''}
                  </Typography>
                </Box>
              );
            })}
          </Box>
          
          <Box sx={{ mt: 'auto', pt: 2, display: 'flex', justifyContent: 'flex-start' }}>
            <Button 
              component={Link}
              to="/calendar"
              sx={{ color: 'primary.main', textTransform: 'none', fontWeight: 500 }}
            >
              View calendar  
            </Button>
          </Box>
        </Box>
      )}
    </Paper>
  );
}
