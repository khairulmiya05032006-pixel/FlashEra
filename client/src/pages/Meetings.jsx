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
  Skeleton,
  Typography,
  Box,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import VideocamIcon from '@mui/icons-material/Videocam';
import CloseIcon from '@mui/icons-material/Close';
import { Video, Calendar, Copy, Check, ArrowRight } from 'lucide-react';
import api from '../services/api';

// ── Loading Skeleton ─────────────────────────────────────────────────────────
function MeetingSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map(i => (
        <div 
          key={i} 
          className="rounded-xl p-4 flex items-center gap-4 transition-colors"
          style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '14px',
          }}
        >
          <div className="flex-1">
            <Skeleton variant="text" width="40%" height={28} sx={{ bgcolor: 'var(--color-surface-hover)' }} />
            <Skeleton variant="text" width="65%" height={20} sx={{ mt: 0.5, bgcolor: 'var(--color-surface-hover)' }} />
            <div className="flex gap-4 mt-2">
              <Skeleton variant="text" width={110} height={20} sx={{ bgcolor: 'var(--color-surface-hover)' }} />
              <Skeleton variant="rounded" width={80} height={24} sx={{ bgcolor: 'var(--color-surface-hover)' }} />
            </div>
          </div>
          <Skeleton variant="rounded" width={100} height={38} sx={{ borderRadius: '10px', bgcolor: 'var(--color-surface-hover)' }} />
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
      const url = search && search.trim() ? `/meetings?search=${encodeURIComponent(search.trim())}` : '/meetings';
      const res = await api.get(url);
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
      showSnack('Meeting scheduled successfully');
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

  // TextField style helper for theme consistency
  const inputSx = {
    '& .MuiOutlinedInput-root': {
      backgroundColor: 'var(--color-surface-secondary)',
      color: 'var(--color-text-primary)',
      borderRadius: '10px',
      fontSize: '14px',
      '& fieldset': {
        borderColor: 'var(--color-border)',
        transition: 'border-color 0.2s ease',
      },
      '&:hover fieldset': {
        borderColor: 'var(--color-border-strong)',
      },
      '&.Mui-focused fieldset': {
        borderColor: 'var(--color-brand)',
        borderWidth: '1.5px',
      },
    },
    '& .MuiInputLabel-root': {
      color: 'var(--color-text-secondary)',
      '&.Mui-focused': {
        color: 'var(--color-brand)',
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Meetings
          </h1>
          <p className="text-sm mt-1 text-[var(--color-text-secondary)]">
            Schedule and join secure P2P video calls.
          </p>
        </div>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={() => setShowModal(true)}
          sx={{ 
            maxWidth: 'max-content',
            bgcolor: 'var(--color-brand)',
            color: '#FFFFFF',
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: '10px',
            px: 2.5,
            py: 1,
            boxShadow: 'var(--shadow-sm)',
            '&:hover': {
              bgcolor: 'var(--color-brand-hover)',
              boxShadow: 'var(--shadow-card)',
            }
          }}
        >
          New Meeting
        </Button>
      </header>

      {/* Main Grid: Left Join Card + Right Scheduled List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Join via Code Card */}
        <div className="lg:col-span-1">
          <div 
            className="p-5 flex flex-col gap-4 sticky top-20"
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 16,
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <div 
                className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                style={{
                  background: 'var(--color-brand-soft)',
                  color: 'var(--color-brand)',
                }}
              >
                <Video size={18} strokeWidth={2.2} />
              </div>
              <div>
                <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)] leading-snug">
                  Join via Code
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  Have an invitation? Enter the room code below.
                </p>
              </div>
            </div>

            <form onSubmit={handleJoinExisting} className="flex flex-col gap-3 mt-1">
              <TextField 
                required
                placeholder="Enter room code..." 
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                fullWidth
                size="small"
                autoComplete="off"
                sx={inputSx}
              />
              <Button 
                type="submit" 
                variant="contained" 
                endIcon={<ArrowRight size={16} />}
                disabled={!joinCode.trim()}
                sx={{ 
                  bgcolor: 'var(--color-brand)',
                  color: '#FFFFFF',
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '13.5px',
                  borderRadius: '10px',
                  py: 1,
                  boxShadow: 'none',
                  '&:hover': {
                    bgcolor: 'var(--color-brand-hover)',
                    boxShadow: 'var(--shadow-sm)',
                  },
                  '&.Mui-disabled': {
                    bgcolor: 'var(--color-surface-hover)',
                    color: 'var(--color-text-muted)',
                  }
                }}
              >
                Join Meeting
              </Button>
            </form>
          </div>
        </div>

        {/* Right: Scheduled Meetings List */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Search Bar */}
          <div 
            className="flex items-center gap-3 px-3.5 py-2"
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '12px',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <SearchIcon sx={{ color: 'var(--color-text-muted)', fontSize: 20 }} />
            <input 
              type="text"
              placeholder="Search scheduled meetings..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)]"
            />
            {search && (
              <button 
                onClick={() => setSearch('')}
                className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] p-1 rounded-md transition-colors"
                title="Clear search"
              >
                <CloseIcon fontSize="small" sx={{ fontSize: 16 }} />
              </button>
            )}
          </div>

          {/* Meeting Cards or States */}
          {loading ? (
             <MeetingSkeleton />
          ) : meetings.length === 0 ? (
            <div 
              className="p-12 text-center flex flex-col items-center justify-center"
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 16,
              }}
            >
              <div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
                style={{
                  background: 'var(--color-surface-secondary)',
                  color: 'var(--color-text-muted)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <Video size={24} strokeWidth={1.75} />
              </div>
              <h3 className="text-base font-semibold text-[var(--color-text-primary)]">
                No meetings found
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)] mt-1 mb-5 max-w-sm">
                {search 
                  ? 'No scheduled meetings matched your search criteria.' 
                  : 'Get started by creating a new meeting or schedule one for later.'}
              </p>
              <Button 
                variant="contained" 
                startIcon={<AddIcon />} 
                onClick={() => setShowModal(true)}
                sx={{
                  bgcolor: 'var(--color-brand)',
                  color: '#FFFFFF',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: '10px',
                  px: 3,
                  py: 0.9,
                  '&:hover': {
                    bgcolor: 'var(--color-brand-hover)',
                  }
                }}
              >
                Schedule Meeting
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {meetings.map((m) => (
                <div 
                  key={m._id} 
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-200"
                  style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 14,
                    boxShadow: 'var(--shadow-card)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-border-strong)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-[15px] text-[var(--color-text-primary)] truncate">
                      {m.title}
                    </h3>
                    {m.description && (
                      <p className="text-sm text-[var(--color-text-secondary)] mt-0.5 line-clamp-1">
                        {m.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center gap-3.5 mt-2.5">
                      {m.scheduledAt && (
                        <div className="flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                          <Calendar size={13} className="text-[var(--color-text-muted)]" />
                          <span>
                            {new Date(m.scheduledAt).toLocaleString([], { 
                              dateStyle: 'medium', 
                              timeStyle: 'short' 
                            })}
                          </span>
                        </div>
                      )}
                      
                      {/* Code Badge with Quick Copy */}
                      <div className="flex items-center gap-1">
                        <span 
                          className="text-xs px-2.5 py-0.5 rounded-md font-mono font-semibold flex items-center gap-1.5"
                          style={{
                            background: 'var(--color-brand-soft)',
                            color: 'var(--color-brand)',
                            border: '1px solid rgba(232, 80, 2, 0.25)',
                          }}
                        >
                          {m.meetingCode}
                        </span>
                        <Tooltip title={copiedCode === m.meetingCode ? 'Copied!' : 'Copy Code'}>
                          <IconButton 
                            size="small" 
                            onClick={() => copyCode(m.meetingCode)} 
                            sx={{ 
                              color: copiedCode === m.meetingCode ? 'var(--color-success)' : 'var(--color-text-secondary)',
                              p: 0.5,
                              '&:hover': {
                                color: 'var(--color-brand)',
                                bgcolor: 'var(--color-surface-hover)',
                              }
                            }}
                          >
                            {copiedCode === m.meetingCode ? (
                              <Check size={14} className="text-green-500" />
                            ) : (
                              <Copy size={14} />
                            )}
                          </IconButton>
                        </Tooltip>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="shrink-0 flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--color-border)] justify-end">
                    <Tooltip title="Delete meeting">
                      <IconButton 
                        size="small"
                        onClick={() => setDeleteId(m._id)}
                        sx={{ 
                          color: 'var(--color-text-muted)', 
                          p: 1,
                          borderRadius: '8px',
                          '&:hover': { 
                            color: '#EF4444', 
                            bgcolor: 'rgba(239,68,68,0.08)' 
                          } 
                        }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    
                    <Button 
                      variant="contained"
                      onClick={() => navigate(`/meetings/${m.meetingCode}`)}
                      sx={{ 
                        bgcolor: 'var(--color-brand)',
                        color: '#FFFFFF',
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '13px',
                        borderRadius: '9px',
                        px: 2.2,
                        py: 0.7,
                        boxShadow: 'none',
                        '&:hover': {
                          bgcolor: 'var(--color-brand-hover)',
                          boxShadow: 'var(--shadow-sm)',
                        }
                      }}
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
        PaperProps={{
          sx: {
            bgcolor: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            borderRadius: '16px',
            boxShadow: 'var(--shadow-lg)',
            backgroundImage: 'none',
            p: 1,
          }
        }}
      >
        <form onSubmit={handleCreate}>
          <DialogTitle 
            id="schedule-dialog-title" 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1.5,
              fontWeight: 700,
              fontSize: '18px',
              color: 'var(--color-text-primary)',
              pb: 1,
            }}
          >
            <div 
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{
                background: 'var(--color-brand-soft)',
                color: 'var(--color-brand)',
              }}
            >
              <VideocamIcon fontSize="small" />
            </div>
            Schedule Meeting
          </DialogTitle>
          
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: '16px !important' }}>
            <TextField 
              label="Meeting Title" 
              required 
              autoFocus 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              fullWidth
              sx={inputSx}
            />
            <TextField 
              label="Description (Optional)" 
              multiline 
              minRows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add agenda, discussion topics, or notes..."
              fullWidth
              sx={inputSx}
            />
            <TextField 
              label="Scheduled Time (Optional)" 
              type="datetime-local" 
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              InputLabelProps={{ shrink: true }}
              fullWidth
              sx={inputSx}
            />
          </DialogContent>
          
          <DialogActions sx={{ px: 3, pb: 2, pt: 1, gap: 1 }}>
            <Button 
              onClick={() => setShowModal(false)} 
              disabled={saving}
              sx={{
                color: 'var(--color-text-secondary)',
                textTransform: 'none',
                fontWeight: 500,
                borderRadius: '8px',
                '&:hover': {
                  bgcolor: 'var(--color-surface-hover)',
                  color: 'var(--color-text-primary)',
                }
              }}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              variant="contained" 
              disabled={saving || !title.trim()}
              sx={{
                bgcolor: 'var(--color-brand)',
                color: '#FFFFFF',
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '9px',
                px: 2.5,
                py: 0.8,
                boxShadow: 'none',
                '&:hover': {
                  bgcolor: 'var(--color-brand-hover)',
                },
                '&.Mui-disabled': {
                  bgcolor: 'var(--color-surface-hover)',
                  color: 'var(--color-text-muted)',
                }
              }}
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
        PaperProps={{
          sx: {
            bgcolor: 'var(--color-surface)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            borderRadius: '16px',
            boxShadow: 'var(--shadow-lg)',
            backgroundImage: 'none',
            p: 1,
          }
        }}
      >
        <DialogTitle id="del-meeting-title" sx={{ fontWeight: 700, fontSize: '18px', color: 'var(--color-text-primary)' }}>
          Delete Meeting?
        </DialogTitle>
        <DialogContent>
          <Typography sx={{ color: 'var(--color-text-secondary)', fontSize: '14px' }}>
            This meeting schedule will be permanently removed. Invited participants will no longer see it.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button 
            onClick={() => setDeleteId(null)} 
            disabled={deleting}
            sx={{
              color: 'var(--color-text-secondary)',
              textTransform: 'none',
              fontWeight: 500,
              borderRadius: '8px',
              '&:hover': {
                bgcolor: 'var(--color-surface-hover)',
                color: 'var(--color-text-primary)',
              }
            }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            variant="contained" 
            disabled={deleting}
            sx={{
              bgcolor: '#EF4444',
              color: '#FFFFFF',
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '9px',
              px: 2.2,
              '&:hover': {
                bgcolor: '#DC2626',
              }
            }}
          >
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
        <Alert 
          severity={snack.severity} 
          variant="filled" 
          sx={{ 
            minWidth: 280,
            borderRadius: '10px',
            boxShadow: 'var(--shadow-lg)',
          }} 
          onClose={() => setSnack(s => ({ ...s, open: false }))}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
