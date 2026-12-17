import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, 
  FileText, 
  Archive, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import api from '../services/api';
import NoteCard from '../components/notes/NoteCard';
import NotesFilters from '../components/notes/NotesFilters';
import NoteThemePicker from '../components/notes/NoteThemePicker';

// ── Shimmer Skeleton matching 220px card dimensions ────────────────────────────
function NotesSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <div 
          key={i} 
          className="relative rounded-[18px] p-6 h-[224px] flex flex-col justify-between border border-[var(--color-border)] bg-[var(--color-surface)] animate-pulse overflow-hidden"
        >
          <div>
            <div className="w-2/3 h-5 bg-[var(--color-border)] rounded-md mb-4" />
            <div className="w-full h-3.5 bg-[var(--color-border)] rounded mb-2.5 opacity-60" />
            <div className="w-5/6 h-3.5 bg-[var(--color-border)] rounded mb-2.5 opacity-60" />
            <div className="w-3/4 h-3.5 bg-[var(--color-border)] rounded opacity-60" />
          </div>
          <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-between">
            <div className="w-20 h-4 bg-[var(--color-border)] rounded-full" />
            <div className="w-14 h-3.5 bg-[var(--color-border)] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const navigate = useNavigate();

  // Delete modal state
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Theme Picker state
  const [themePickerNote, setThemePickerNote] = useState(null);

  // Snackbar notifications
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const showSnack = (message, severity = 'success') => setSnack({ open: true, message, severity });

  // Fetch Notes
  const fetchNotes = useCallback(async () => {
    try {
      let url = `/notes?limit=100&filter=${activeFilter}`;
      if (search.trim()) {
        url += `&search=${encodeURIComponent(search.trim())}`;
      }
      const res = await api.get(url);
      if (res.data.success) {
        setNotes(res.data.data);
      }
    } catch {
      showSnack('Failed to load notes', 'error');
    } finally {
      setLoading(false);
    }
  }, [activeFilter, search]);

  useEffect(() => {
    const timer = setTimeout(fetchNotes, 250);
    return () => clearTimeout(timer);
  }, [fetchNotes]);

  // Create Note
  const handleCreateNote = async () => {
    try {
      const res = await api.post('/notes', { 
        title: 'Untitled Note', 
        content: '',
        color: 'MIDNIGHT_INDIGO',
        colorType: 'PRESET'
      });
      if (res.data.success) {
        navigate(`/notes/${res.data.data._id}`);
      }
    } catch {
      showSnack('Failed to create note', 'error');
    }
  };

  // Pin Toggle
  const handlePinToggle = async (note) => {
    try {
      const updatedPinned = !note.isPinned;
      const res = await api.put(`/notes/${note._id}`, { isPinned: updatedPinned });
      if (res.data.success) {
        setNotes(prev => prev.map(n => n._id === note._id ? { ...n, isPinned: updatedPinned } : n));
        showSnack(updatedPinned ? 'Note pinned to top' : 'Note unpinned');
      }
    } catch {
      showSnack('Failed to update pin state', 'error');
    }
  };

  // Archive Toggle
  const handleArchiveToggle = async (note) => {
    try {
      const updatedArchived = !note.isArchived;
      const res = await api.put(`/notes/${note._id}`, { isArchived: updatedArchived });
      if (res.data.success) {
        // If currently in 'all' and archived, remove it from view
        if (activeFilter !== 'archived' && updatedArchived) {
          setNotes(prev => prev.filter(n => n._id !== note._id));
        } else if (activeFilter === 'archived' && !updatedArchived) {
          setNotes(prev => prev.filter(n => n._id !== note._id));
        } else {
          setNotes(prev => prev.map(n => n._id === note._id ? { ...n, isArchived: updatedArchived } : n));
        }
        showSnack(updatedArchived ? 'Note archived' : 'Note restored');
      }
    } catch {
      showSnack('Failed to update archive state', 'error');
    }
  };

  // Duplicate Note
  const handleDuplicate = async (note) => {
    try {
      const res = await api.post(`/notes/${note._id}/duplicate`);
      if (res.data.success) {
        setNotes(prev => [res.data.data, ...prev]);
        showSnack('Note duplicated');
      }
    } catch {
      showSnack('Failed to duplicate note', 'error');
    }
  };

  // Apply Theme from Theme Picker
  const handleApplyTheme = async ({ color, colorType }) => {
    if (!themePickerNote) return;
    try {
      const res = await api.put(`/notes/${themePickerNote._id}`, { color, colorType });
      if (res.data.success) {
        setNotes(prev => prev.map(n => n._id === themePickerNote._id ? { ...n, color, colorType } : n));
        showSnack('Note theme updated');
      }
    } catch {
      showSnack('Failed to update note theme', 'error');
    } finally {
      setThemePickerNote(null);
    }
  };

  // Delete Confirm
  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/notes/${deleteId}`);
      setNotes(prev => prev.filter(n => n._id !== deleteId));
      setDeleteId(null);
      showSnack('Note deleted');
    } catch {
      showSnack('Failed to delete note', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Counts for filter pills
  const counts = useMemo(() => {
    return {
      all: notes.filter(n => !n.isArchived).length,
      pinned: notes.filter(n => n.isPinned && !n.isArchived).length,
      archived: notes.filter(n => n.isArchived).length,
    };
  }, [notes]);

  return (
    <div className="relative min-h-screen w-full pb-16">
      {/* ── Ambient Decorative Lighting (Inspired by reference) ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div 
          className="absolute -top-[10%] left-[15%] w-[600px] h-[600px] rounded-full opacity-25 filter blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(107, 114, 255, 0.4) 0%, transparent 70%)' }}
        />
        <div 
          className="absolute top-[40%] right-[10%] w-[500px] h-[500px] rounded-full opacity-20 filter blur-[140px]"
          style={{ background: 'radial-gradient(circle, rgba(183, 139, 255, 0.35) 0%, transparent 70%)' }}
        />
        <div 
          className="absolute bottom-[5%] left-[20%] w-[450px] h-[450px] rounded-full opacity-15 filter blur-[130px]"
          style={{ background: 'radial-gradient(circle, rgba(255, 62, 0, 0.3) 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        {/* ── Page Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text-primary,#F7F8FA)]">
              Notes
            </h1>
            <p className="text-sm text-[var(--color-text-muted,#818796)] mt-1">
              Capture ideas. Organize thoughts. Keep what matters.
            </p>
          </div>

          <Button
            variant="contained"
            onClick={handleCreateNote}
            startIcon={<AddIcon sx={{ fontSize: 20 }} />}
            sx={{
              bgcolor: '#FF3E00',
              color: '#FFFFFF',
              fontWeight: 600,
              fontSize: '0.875rem',
              textTransform: 'none',
              borderRadius: 2.5,
              px: 2.75,
              py: 1,
              boxShadow: '0 4px 16px rgba(255, 62, 0, 0.35)',
              alignSelf: { xs: 'flex-start', sm: 'center' },
              transition: 'all 0.2s',
              '&:hover': {
                bgcolor: '#FF5722',
                boxShadow: '0 6px 20px rgba(255, 62, 0, 0.45)',
                transform: 'translateY(-1px)'
              },
              '&:active': {
                transform: 'none'
              }
            }}
          >
            New Note
          </Button>
        </div>

        {/* ── Search & Filter Bar ── */}
        <NotesFilters
          search={search}
          onSearchChange={setSearch}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          counts={counts}
        />

        {/* ── Notes Grid ── */}
        {loading ? (
          <NotesSkeleton />
        ) : notes.length === 0 ? (
          <div 
            className="flex flex-col items-center justify-center py-20 px-6 rounded-2xl border border-[var(--color-border)] text-center my-6"
            style={{
              background: 'linear-gradient(145deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))',
              backdropFilter: 'blur(16px)',
            }}
          >
            <div className="w-16 h-16 rounded-2xl bg-[rgba(255,62,0,0.1)] border border-[rgba(255,62,0,0.2)] flex items-center justify-center text-[var(--color-brand,#FF3E00)] mb-4">
              {activeFilter === 'archived' ? <Archive size={28} /> : <FileText size={28} />}
            </div>
            <h3 className="text-lg font-semibold text-[var(--color-text-primary,#F7F8FA)] mb-1">
              {search ? 'No notes match your search' : 'Nothing here yet'}
            </h3>
            <p className="text-sm text-[var(--color-text-muted,#818796)] max-w-sm mb-6">
              {search 
                ? 'Try adjusting your keywords or clearing the search filter.' 
                : 'Capture an idea, meeting note, or something worth remembering.'}
            </p>
            {!search && activeFilter !== 'archived' && (
              <button
                onClick={handleCreateNote}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-[var(--color-brand,#FF3E00)] hover:bg-[#FF5722] transition-all shadow-md"
              >
                <Plus size={16} /> Create Note
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {notes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                onPinToggle={handlePinToggle}
                onArchiveToggle={handleArchiveToggle}
                onDuplicate={handleDuplicate}
                onDeleteRequest={setDeleteId}
                onOpenThemePicker={setThemePickerNote}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Theme Picker Popover ── */}
      <NoteThemePicker
        isOpen={Boolean(themePickerNote)}
        onClose={() => setThemePickerNote(null)}
        initialTheme={themePickerNote?.color || 'MIDNIGHT_INDIGO'}
        initialColorType={themePickerNote?.colorType || 'PRESET'}
        onApplyTheme={handleApplyTheme}
      />

      {/* ── Delete Confirmation Dialog ── */}
      <Dialog 
        open={Boolean(deleteId)} 
        onClose={() => setDeleteId(null)} 
        maxWidth="xs" 
        fullWidth 
        PaperProps={{ 
          sx: { 
            bgcolor: 'var(--color-surface-elevated, #1C1F28)', 
            backgroundImage: 'none', 
            border: '1px solid var(--color-border)', 
            borderRadius: 3 
          } 
        }}
      >
        <DialogTitle sx={{ color: 'var(--color-text-primary)', fontWeight: 600, borderBottom: '1px solid var(--color-border)' }}>
          Delete Note?
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          <p className="text-sm text-[var(--color-text-muted)] m-0">
            This note will be permanently removed. This action cannot be undone.
          </p>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, borderTop: '1px solid var(--color-border)' }}>
          <button 
            onClick={() => setDeleteId(null)} 
            disabled={deleting} 
            className="px-4 py-2 rounded-lg text-sm text-[var(--color-text-secondary)] hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleDeleteConfirm} 
            disabled={deleting} 
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </DialogActions>
      </Dialog>

      {/* ── Snackbar Notifications ── */}
      <Snackbar 
        open={snack.open} 
        autoHideDuration={3000} 
        onClose={() => setSnack(s => ({ ...s, open: false }))} 
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnack(s => ({ ...s, open: false }))} 
          severity={snack.severity} 
          sx={{ 
            bgcolor: 'var(--color-surface-elevated)', 
            color: 'var(--color-text-primary)', 
            border: '1px solid var(--color-border)' 
          }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
