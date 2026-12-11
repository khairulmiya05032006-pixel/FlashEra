import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
  Tooltip,
  InputAdornment,
  Skeleton,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';
import VideocamIcon from '@mui/icons-material/Videocam';
import { Video, Calendar, Copy, Check } from 'lucide-react';
import api from '../services/api';

// ── Loading Skeleton ─────────────────────────────────────────────────────────
function MeetingSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map(i => (
        <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex items-center gap-4">
          <div className="flex-1">
            <Skeleton variant="text" width="50%" height={28} />
            <Skeleton variant="text" width="70%" height={20} sx={{ mt: 0.5 }} />
            <div className="flex gap-4 mt-2">
              <Skeleton variant="text" width={100} height={20} />
              <Skeleton variant="rounded" width={80} height={24} />
            </div>
          </div>
          <Skeleton variant="rounded" width={100} height={36} />
        </div>
      ))}
    </div>
  );
}

export default function Meetings() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Create Modal
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  
  // Delete Dialog
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Copy Feedback
  const [copiedCode, setCopiedCode] = useState(null);
  const [joinCode, setJoinCode] = useState('');
  
  // Snackbar
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const showSnack = (message, severity = 'success') => setSnack({ open: true, message, severity });

  const navigate = useNavigate();

  const fetchMeetings = useCallback(async () => {
    try {
      const res = await api.get(`/meetings?search=${encodeURIComponent(search)}`);
      if (res.data.success) setMeetings(res.data.data);
    } catch {
      showSnack('Failed to fetch meetings', 'error');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => fetchMeetings(), 300);
    return () => clearTimeout(t);
  }, [fetchMeetings]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const payload = { 
        title: title.trim(), 
        description, 
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined 
      };
      await api.post('/meetings', payload);
      setShowModal(false);
      setTitle('');
      setDescription('');
      setScheduledAt('');
      fetchMeetings();
      showSnack('Meeting scheduled');
    } catch {
      showSnack('Failed to create meeting', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/meetings/${deleteId}`);
      setDeleteId(null);
      fetchMeetings();
      showSnack('Meeting deleted');
    } catch {
      showSnack('Failed to delete meeting', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleJoinExisting = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    try {
      const res = await api.get(`/meetings/validate/${joinCode.trim()}`);
      if (res.data.success) {
        navigate(`/meetings/${joinCode.trim()}`);
      }
    } catch {
      showSnack('Invalid room code or meeting not found.', 'error');
    }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Meetings</h1>
          <p className="text-gray-400 mt-1">Schedule and join secure P2P video calls.</p>
        </div>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={() => setShowModal(true)}
          sx={{ maxWidth: 'max-content' }}
        >
          New Meeting
        </Button>
      </header>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-1/3">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-sm">
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'white', mb: 2 }}>
              Join via Code
            </Typography>
            <form onSubmit={handleJoinExisting} className="flex flex-col gap-3">
              <TextField 
                required
                placeholder="Enter room code..." 
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                fullWidth
                size="small"
                autoComplete="off"
              />
              <Button 
                type="submit" 
                variant="outlined" 
                sx={{ color: 'text.primary', borderColor: 'divider', '&:hover': { bgcolor: 'action.hover' } }}
              >
                Join Meeting
              </Button>
            </form>
          </div>
        </div>

        <div className="md:w-2/3 space-y-4">
          <TextField 
            placeholder="Search scheduled meetings..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.disabled' }} />
                </InputAdornment>
              ),
            }}
          />

          {loading ? (
             <MeetingSkeleton />
          ) : meetings.length === 0 ? (
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-12 text-center">
              <Video className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-300">No meetings found</h3>
              <p className="text-gray-500 mt-2 mb-6">Schedule a new meeting to get started.</p>
              <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => setShowModal(true)}>
                Schedule Meeting
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {meetings.map(m => (
                <div key={m._id} className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-4 transition-colors hover:border-gray-500">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-lg text-white truncate">{m.title}</h3>
                    {m.description && <p className="text-sm text-gray-400 mt-1 truncate">{m.description}</p>}
                    <div className="flex flex-wrap items-center gap-4 mt-2">
                      {m.scheduledAt && (
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(m.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-primary-main bg-primary-main/10 px-2 py-0.5 rounded font-mono border border-primary-main/20">
                          {m.meetingCode}
                        </span>
                        <Tooltip title="Copy code">
                          <IconButton size="small" onClick={() => copyCode(m.meetingCode)} sx={{ color: 'text.secondary' }}>
                            {copiedCode === m.meetingCode ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                          </IconButton>
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 mt-3 md:mt-0">
                    <Tooltip title="Delete meeting">
                      <IconButton 
                        size="small"
                        onClick={() => setDeleteId(m._id)}
                        sx={{ color: 'text.secondary', '&:hover': { color: 'error.main', bgcolor: 'rgba(239,68,68,0.08)' } }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Button 
                      variant="contained"
                      color="primary"
                      onClick={() => navigate(`/meetings/${m.meetingCode}`)}
                      sx={{ ml: 1, py: 0.75 }}
                    >
                      Join Room
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Schedule Meeting Dialog */}
      <Dialog 
        open={showModal} 
        onClose={() => setShowModal(false)}
        maxWidth="sm"
        fullWidth
        aria-labelledby="schedule-dialog-title"
      >
        <form onSubmit={handleCreate}>
          <DialogTitle id="schedule-dialog-title" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <VideocamIcon sx={{ color: 'primary.main' }} />
            Schedule Meeting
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
            <TextField 
              label="Scheduled Time (Optional)" 
              type="datetime-local" 
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
              inputProps={{ style: { colorScheme: 'dark' } }}
              fullWidth
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setShowModal(false)} color="inherit" disabled={saving}>Cancel</Button>
            <Button 
              type="submit" 
              variant="contained" 
              color="primary" 
              disabled={saving}
            >
              {saving ? 'Creating...' : 'Create Meeting'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog 
        open={!!deleteId} 
        onClose={() => setDeleteId(null)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="del-meeting-title"
      >
        <DialogTitle id="del-meeting-title">Delete Meeting?</DialogTitle>
        <DialogContent>
          <Typography color="text.secondary">This meeting schedule will be permanently removed.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)} color="inherit" disabled={deleting}>Cancel</Button>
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
