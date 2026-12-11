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
  Skeleton,
  Snackbar,
  Alert,
  Tooltip,
  InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import { FileText } from 'lucide-react';
import api from '../services/api';

// ── Note color themes (preserved exactly as before) ───────────────────────────
const colorClasses = {
  default: 'bg-gray-800 border-gray-700 text-gray-100',
  red:     'bg-red-900/40 border-red-800 text-red-100',
  blue:    'bg-blue-900/40 border-blue-800 text-blue-100',
  green:   'bg-green-900/40 border-green-800 text-green-100',
  yellow:  'bg-yellow-900/40 border-yellow-800 text-yellow-100',
};

// ── Loading skeleton ──────────────────────────────────────────────────────────
function NotesSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {[1, 2, 3, 4, 5, 6].map(i => (
        <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-5 h-56 flex flex-col gap-2">
          <Skeleton variant="text" width="70%" height={28} />
          <Skeleton variant="text" width="100%" height={18} />
          <Skeleton variant="text" width="90%" height={18} />
          <Skeleton variant="text" width="80%" height={18} />
          <div className="mt-auto">
            <Skeleton variant="text" width="40%" height={14} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Notes() {
  const [notes, setNotes]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const navigate = useNavigate();

  // Delete confirm dialog
  const [deleteId, setDeleteId]   = useState(null);
  const [deleting, setDeleting]   = useState(false);

  // Snackbar
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const showSnack = (message, severity = 'success') =>
    setSnack({ open: true, message, severity });

  const fetchNotes = useCallback(async () => {
    try {
      let url = '/notes?limit=50';
      if (search) url += `&search=${encodeURIComponent(search)}`;
      const res = await api.get(url);
      if (res.data.success) setNotes(res.data.data);
    } catch {
      showSnack('Failed to load notes', 'error');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchNotes, 300);
    return () => clearTimeout(t);
  }, [fetchNotes]);

  const handleCreateNote = async () => {
    try {
      const res = await api.post('/notes', { title: 'Untitled Note', color: 'default' });
      if (res.data.success) navigate(`/notes/${res.data.data._id}`);
    } catch {
      showSnack('Failed to create note', 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/notes/${deleteId}`);
      setDeleteId(null);
      fetchNotes();
      showSnack('Note deleted');
    } catch {
      showSnack('Failed to delete note', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const stripHtml = (html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Notes</h1>
          <p className="text-gray-400 mt-1">Capture your thoughts and ideas.</p>
        </div>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleCreateNote}
          sx={{ maxWidth: 'max-content' }}
        >
          New Note
        </Button>
      </header>

      {/* Search */}
      <TextField
        placeholder="Search notes..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        fullWidth
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon sx={{ color: 'text.disabled' }} />
            </InputAdornment>
          ),
        }}
      />

      {/* Note grid */}
      {loading ? (
        <NotesSkeleton />
      ) : notes.length === 0 ? (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-12 text-center">
          <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-300">No notes found</h3>
          <p className="text-gray-500 mt-2 mb-6">Create your first note to get started.</p>
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={handleCreateNote}>
            New Note
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {notes.map(note => {
            const theme = colorClasses[note.color] || colorClasses.default;
            return (
              <div
                key={note._id}
                onClick={() => navigate(`/notes/${note._id}`)}
                className={`relative group cursor-pointer border rounded-xl p-5 h-56 flex flex-col transition-all hover:scale-[1.02] hover:shadow-lg ${theme}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg truncate pr-6">{note.title}</h3>
                  <Tooltip title="Delete note">
                    <IconButton
                      aria-label="Delete note"
                      onClick={e => { e.stopPropagation(); setDeleteId(note._id); }}
                      size="small"
                      className="absolute top-4 right-4 opacity-0 group-hover:opacity-100"
                      sx={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        opacity: 0,
                        color: 'white',
                        bgcolor: 'rgba(0,0,0,0.2)',
                        '.group:hover &': { opacity: 1 },
                        '&:hover': { bgcolor: 'rgba(0,0,0,0.4)' },
                        transition: 'opacity 0.2s',
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </div>
                <p className="text-sm opacity-80 line-clamp-5 flex-1 whitespace-pre-wrap">
                  {stripHtml(note.content || 'Empty note...')}
                </p>
                <div className="mt-4 text-xs opacity-60">
                  {new Date(note.updatedAt).toLocaleDateString()}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete confirm dialog */}
      <Dialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="delete-note-title"
        aria-describedby="delete-note-desc"
      >
        <DialogTitle id="delete-note-title">Delete Note?</DialogTitle>
        <DialogContent id="delete-note-desc">
          <p className="text-gray-300">This note will be permanently deleted.</p>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)} color="inherit" disabled={deleting}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete'}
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
        <Alert severity={snack.severity} variant="standard" sx={{ minWidth: 280 }}
          onClose={() => setSnack(s => ({ ...s, open: false }))}>
          {snack.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
