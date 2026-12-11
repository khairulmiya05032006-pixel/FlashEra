import React, { useEffect, useState, useMemo } from 'react';
import {
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Checkbox,
  Snackbar,
  Alert,
  Tooltip,
  ButtonGroup,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DeleteIcon from '@mui/icons-material/Delete';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import api from '../services/api';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  
  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isAllDay, setIsAllDay] = useState(false);
  const [saving, setSaving] = useState(false);

  // Delete confirm dialog
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Snackbar
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const showSnack = (message, severity = 'success') => setSnack({ open: true, message, severity });

  const fetchEvents = async (date) => {
    setLoading(true);
    try {
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      // Expand range slightly to show overflow days if needed
      startOfMonth.setDate(startOfMonth.getDate() - 7);
      endOfMonth.setDate(endOfMonth.getDate() + 7);

      const res = await api.get(`/calendar?start=${startOfMonth.toISOString()}&end=${endOfMonth.toISOString()}`);
      if (res.data.success) {
        setEvents(res.data.data);
      }
    } catch (error) {
      showSnack('Failed to fetch events', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(currentDate);
  }, [currentDate]);

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysCount = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    // Padding for previous month
    for (let i = 0; i < firstDay; i++) days.push(null);
    // Days in current month
    for (let i = 1; i <= daysCount; i++) days.push(new Date(year, month, i));
    return days;
  }, [currentDate]);

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const handleToday = () => setCurrentDate(new Date());

  const openModal = (dateOrEvent = null) => {
    if (dateOrEvent instanceof Date) {
      setEditingEvent(null);
      setTitle('');
      setDescription('');
      const tzoffset = (new Date()).getTimezoneOffset() * 60000; 
      const localISOTime = (new Date(dateOrEvent - tzoffset)).toISOString().slice(0, -1);
      setStartDate(localISOTime.slice(0, 16));
      setEndDate(localISOTime.slice(0, 16));
      setIsAllDay(false);
    } else if (dateOrEvent) {
      setEditingEvent(dateOrEvent);
      setTitle(dateOrEvent.title);
      setDescription(dateOrEvent.description || '');
      setIsAllDay(dateOrEvent.isAllDay);
      const formatLocal = (dStr) => {
        const d = new Date(dStr);
        const tzoffset = d.getTimezoneOffset() * 60000;
        return (new Date(d.getTime() - tzoffset)).toISOString().slice(0, 16);
      };
      setStartDate(formatLocal(dateOrEvent.startDate));
      setEndDate(formatLocal(dateOrEvent.endDate));
    } else {
      setEditingEvent(null);
      setTitle('');
      setDescription('');
      const tzoffset = (new Date()).getTimezoneOffset() * 60000; 
      const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 16);
      setStartDate(localISOTime);
      setEndDate(localISOTime);
      setIsAllDay(false);
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEvent(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isAllDay
      };
      if (editingEvent) {
        await api.put(`/calendar/${editingEvent._id}`, payload);
        showSnack('Event updated');
      } else {
        await api.post('/calendar', payload);
        showSnack('Event created');
      }
      closeModal();
      fetchEvents(currentDate);
    } catch {
      showSnack('Failed to save event', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!editingEvent) return;
    setDeleting(true);
    try {
      await api.delete(`/calendar/${editingEvent._id}`);
      setDeleteDialog(false);
      closeModal();
      fetchEvents(currentDate);
      showSnack('Event deleted');
    } catch {
      showSnack('Failed to delete event', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const isToday = (date) => {
    const today = new Date();
    return date && date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  };

  const getEventsForDay = (date) => {
    if (!date) return [];
    return events.filter(e => {
      const eStart = new Date(e.startDate);
      return eStart.getDate() === date.getDate() && 
             eStart.getMonth() === date.getMonth() && 
             eStart.getFullYear() === date.getFullYear();
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <Typography variant="h5" sx={{ fontWeight: 'bold', color: 'text.primary', minWidth: 200 }}>
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </Typography>
          
          <ButtonGroup variant="outlined" size="small" aria-label="Calendar navigation">
            <Button onClick={handlePrevMonth}><ChevronLeftIcon fontSize="small" /></Button>
            <Button onClick={handleToday} sx={{ px: 3, fontWeight: 'medium' }}>Today</Button>
            <Button onClick={handleNextMonth}><ChevronRightIcon fontSize="small" /></Button>
          </ButtonGroup>
        </div>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={() => openModal()}
          sx={{ maxWidth: 'max-content' }}
        >
          Add Event
        </Button>
      </header>

      {/* Calendar Grid */}
      <div className="flex-1 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden flex flex-col min-h-[500px]">
        {/* Days Header */}
        <div className="grid grid-cols-7 bg-gray-800 border-b border-gray-700 shrink-0">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="py-3 text-center text-sm font-medium text-gray-400">
              {day}
            </div>
          ))}
        </div>
        
        {/* Days Grid */}
        <div className="grid grid-cols-7 flex-1 auto-rows-fr">
          {daysInMonth.map((date, i) => (
            <div 
              key={i} 
              onClick={() => date && openModal(date)}
              className={`min-h-[100px] border-b border-r border-gray-800/50 p-1.5 md:p-2 transition-colors
                ${date ? 'hover:bg-gray-800/30 cursor-pointer' : 'bg-gray-900/50'}
                ${isToday(date) ? 'bg-primary-main/5' : ''}
              `}
            >
              {date && (
                <>
                  <div className={`text-right text-sm mb-1 ${isToday(date) ? 'text-primary-main font-bold' : 'text-gray-400'}`}>
                    <span className={isToday(date) ? 'bg-primary-main text-gray-900 w-7 h-7 inline-flex items-center justify-center rounded-full' : ''}>
                      {date.getDate()}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {getEventsForDay(date).map(e => (
                      <div 
                        key={e._id}
                        onClick={(ev) => { ev.stopPropagation(); openModal(e); }}
                        className={`text-xs px-1.5 py-1 rounded truncate transition-colors ${e.linkedMeetingId ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                        title={e.title}
                      >
                        {!e.isAllDay && <span className="mr-1 opacity-70">{new Date(e.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                        {e.title}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Event Modal */}
      <Dialog 
        open={showModal} 
        onClose={closeModal}
        maxWidth="sm"
        fullWidth
        aria-labelledby="event-dialog-title"
      >
        <form onSubmit={handleSave}>
          <DialogTitle id="event-dialog-title" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarMonthIcon sx={{ color: 'primary.main' }} />
            {editingEvent ? 'Edit Event' : 'New Event'}
          </DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: '20px !important' }}>
            <TextField 
              label="Title" 
              required 
              autoFocus 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              fullWidth
            />
            <TextField 
              label="Description" 
              multiline 
              minRows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional details..."
              fullWidth
            />
            <FormControlLabel
              control={
                <Checkbox 
                  checked={isAllDay} 
                  onChange={(e) => setIsAllDay(e.target.checked)} 
                  color="primary"
                />
              }
              label="All Day Event"
            />
            <div className="grid grid-cols-2 gap-4">
              <TextField 
                label="Start Date" 
                type={isAllDay ? "date" : "datetime-local"} 
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ style: { colorScheme: 'dark' } }}
              />
              <TextField 
                label="End Date" 
                type={isAllDay ? "date" : "datetime-local"} 
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ style: { colorScheme: 'dark' } }}
              />
            </div>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2, justifyContent: 'space-between' }}>
            {editingEvent ? (
              <Button 
                onClick={() => setDeleteDialog(true)} 
                color="error" 
                startIcon={<DeleteIcon />}
              >
                Delete
              </Button>
            ) : <div />}
            <div className="flex gap-2">
              <Button onClick={closeModal} color="inherit" disabled={saving}>Cancel</Button>
              <Button 
                type="submit" 
                variant="contained" 
                color="primary" 
                disabled={saving}
              >
                {saving ? 'Saving...' : 'Save Event'}
              </Button>
            </div>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog 
        open={deleteDialog} 
        onClose={() => setDeleteDialog(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="del-dialog-title"
      >
        <DialogTitle id="del-dialog-title">Delete Event?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">This event will be permanently deleted.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)} color="inherit" disabled={deleting}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar 
        open={snack.open} 
        autoHideDuration={3500} 
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snack.severity} variant="standard" sx={{ minWidth: 280 }} onClose={() => setSnack(s => ({ ...s, open: false }))}>
          {snack.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
