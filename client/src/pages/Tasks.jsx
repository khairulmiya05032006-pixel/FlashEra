import React, { useEffect, useState, useCallback } from 'react';
import {
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  Skeleton,
  Snackbar,
  Alert,
  Tooltip,
  InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import SearchIcon from '@mui/icons-material/Search';
import { CheckSquare, Clock } from 'lucide-react';
import api from '../services/api';

// ─── Status helpers ───────────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: 'TODO',        label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DONE',        label: 'Done' },
];

function statusChipProps(status) {
  if (status === 'DONE')        return { color: 'success', variant: 'outlined', label: 'Done' };
  if (status === 'IN_PROGRESS') return { color: 'warning', variant: 'outlined', label: 'In Progress' };
  return                               { color: 'default', variant: 'outlined', label: 'To Do' };
}

// ─── TaskItem ─────────────────────────────────────────────────────────────────
const TaskItem = React.memo(({ task, toggleStatus, openModal, onDeleteClick }) => {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';
  const chip = statusChipProps(task.status);

  return (
    <div className={`bg-gray-800 border ${task.status === 'DONE' ? 'border-gray-700/50 opacity-75' : 'border-gray-700'} rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-4 transition-all hover:border-gray-500`}>
      <div className="flex items-start gap-4 flex-1">
        <Tooltip title={task.status === 'DONE' ? 'Mark incomplete' : 'Mark done'}>
          <IconButton
            aria-label={task.status === 'DONE' ? 'Mark incomplete' : 'Mark task done'}
            onClick={() => toggleStatus(task)}
            size="small"
            sx={{
              mt: 0.5,
              flexShrink: 0,
              color: task.status === 'DONE' ? 'success.main' : 'text.disabled',
              '&:hover': { color: task.status === 'DONE' ? 'success.main' : 'primary.main' },
            }}
          >
            {task.status === 'DONE'
              ? <CheckCircleIcon fontSize="medium" />
              : <RadioButtonUncheckedIcon fontSize="medium" />}
          </IconButton>
        </Tooltip>

        <div className="flex-1 min-w-0">
          <h3 className={`font-medium text-lg truncate ${task.status === 'DONE' ? 'line-through text-gray-500' : 'text-gray-100'}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-gray-400 mt-1 line-clamp-2">{task.description}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 mt-2">
            {task.dueDate && (
              <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-400' : 'text-gray-500'}`}>
                <Clock className="w-3.5 h-3.5" />
                {new Date(task.dueDate).toLocaleDateString()}
              </div>
            )}
            <Chip
              label={chip.label}
              color={chip.color}
              variant={chip.variant}
              size="small"
              sx={{ fontSize: '0.7rem', height: 22 }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 justify-end">
        <Tooltip title="Edit task">
          <IconButton
            aria-label="Edit task"
            onClick={() => openModal(task)}
            size="small"
            sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
          >
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete task">
          <IconButton
            aria-label="Delete task"
            onClick={() => onDeleteClick(task._id)}
            size="small"
            sx={{ color: 'error.main', '&:hover': { bgcolor: 'rgba(239,68,68,0.08)' } }}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </div>
    </div>
  );
});

// ─── Loading Skeleton ─────────────────────────────────────────────────────────
function TaskSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex items-center gap-4">
          <Skeleton variant="circular" width={28} height={28} />
          <div className="flex-1">
            <Skeleton variant="text" width="60%" height={24} />
            <Skeleton variant="text" width="40%" height={18} sx={{ mt: 0.5 }} />
          </div>
          <Skeleton variant="rounded" width={72} height={22} />
        </div>
      ))}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Tasks() {
  const [tasks, setTasks]               = useState([]);
  const [loading, setLoading]           = useState(true);
  const [search, setSearch]             = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Create / Edit dialog
  const [showModal, setShowModal]   = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving]         = useState(false);
  const [formError, setFormError]   = useState('');

  // Form fields
  const [title, setTitle]           = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus]         = useState('TODO');
  const [dueDate, setDueDate]       = useState('');

  // Delete confirm dialog
  const [deleteId, setDeleteId]     = useState(null);
  const [deleting, setDeleting]     = useState(false);

  // Snackbar
  const [snack, setSnack]           = useState({ open: false, message: '', severity: 'success' });

  const showSnack = (message, severity = 'success') =>
    setSnack({ open: true, message, severity });

  // ── Data ──────────────────────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    try {
      let url = `/tasks?limit=50`;
      if (statusFilter) url += `&status=${statusFilter}`;
      if (search)       url += `&search=${encodeURIComponent(search)}`;
      const res = await api.get(url);
      if (res.data.success) setTasks(res.data.data);
    } catch {
      showSnack('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search]);

  useEffect(() => {
    const t = setTimeout(fetchTasks, 300);
    return () => clearTimeout(t);
  }, [fetchTasks]);

  // ── Modal helpers ─────────────────────────────────────────────────────────
  const openModal = (task = null) => {
    setFormError('');
    if (task) {
      setEditingTask(task);
      setTitle(task.title);
      setDescription(task.description || '');
      setStatus(task.status);
      setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
    } else {
      setEditingTask(null);
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setDueDate('');
    }
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditingTask(null); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) { setFormError('Title is required'); return; }
    setSaving(true);
    setFormError('');
    try {
      const payload = { title: title.trim(), description, status, dueDate: dueDate || undefined };
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, payload);
        showSnack('Task updated');
      } else {
        await api.post('/tasks', payload);
        showSnack('Task created');
      }
      closeModal();
      fetchTasks();
    } catch {
      setFormError('Failed to save task. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ────────────────────────────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/tasks/${deleteId}`);
      setDeleteId(null);
      fetchTasks();
      showSnack('Task deleted');
    } catch {
      showSnack('Failed to delete task', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // ── Toggle status ─────────────────────────────────────────────────────────
  const toggleStatus = async (task) => {
    const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    try {
      await api.put(`/tasks/${task._id}`, { status: newStatus });
      fetchTasks();
    } catch {
      showSnack('Failed to update task', 'error');
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Tasks</h1>
          <p className="text-gray-400 mt-1">Manage your to-dos and action items.</p>
        </div>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => openModal()}
          sx={{ maxWidth: 'max-content' }}
        >
          Add Task
        </Button>
      </header>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <TextField
          placeholder="Search tasks..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'text.disabled' }} />
              </InputAdornment>
            ),
          }}
          sx={{ flex: 1 }}
        />
        <TextField
          select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          sx={{ width: { xs: '100%', md: 192 } }}
        >
          <MenuItem value="">All Statuses</MenuItem>
          {STATUS_OPTIONS.map(o => (
            <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
          ))}
        </TextField>
      </div>

      {/* Task List */}
      {loading ? (
        <TaskSkeleton />
      ) : tasks.length === 0 ? (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-12 text-center">
          <CheckSquare className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-300">No tasks found</h3>
          <p className="text-gray-500 mt-2 mb-6">Create a new task to get started.</p>
          <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => openModal()}>
            Create Task
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map(task => (
            <TaskItem
              key={task._id}
              task={task}
              toggleStatus={toggleStatus}
              openModal={openModal}
              onDeleteClick={id => setDeleteId(id)}
            />
          ))}
        </div>
      )}

      {/* ── Create / Edit Dialog ── */}
      <Dialog
        open={showModal}
        onClose={closeModal}
        maxWidth="sm"
        fullWidth
        aria-labelledby="task-dialog-title"
        aria-describedby="task-dialog-desc"
      >
        <form onSubmit={handleSave}>
          <DialogTitle id="task-dialog-title">
            {editingTask ? 'Edit Task' : 'New Task'}
          </DialogTitle>
          <DialogContent id="task-dialog-desc" sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: '20px !important' }}>
            <TextField
              label="Title"
              required
              autoFocus
              value={title}
              onChange={e => { setTitle(e.target.value); setFormError(''); }}
              error={!!formError}
              helperText={formError || ' '}
              inputProps={{ maxLength: 200 }}
            />
            <TextField
              label="Description"
              multiline
              minRows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Optional details..."
            />
            <div className="grid grid-cols-2 gap-4">
              <TextField
                select
                label="Status"
                value={status}
                onChange={e => setStatus(e.target.value)}
              >
                {STATUS_OPTIONS.map(o => (
                  <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>
                ))}
              </TextField>
              <TextField
                label="Due Date"
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ style: { colorScheme: 'dark' } }}
              />
            </div>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeModal} color="inherit" disabled={saving}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={saving}
              startIcon={saving ? null : undefined}
            >
              {saving ? 'Saving…' : 'Save Task'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* ── Delete Confirm Dialog ── */}
      <Dialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-desc"
      >
        <DialogTitle id="delete-dialog-title">Delete Task?</DialogTitle>
        <DialogContent id="delete-dialog-desc">
          <p className="text-gray-300">This action cannot be undone.</p>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteId(null)} color="inherit" disabled={deleting}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={deleting}
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Snackbar ── */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3500}
        onClose={() => setSnack(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnack(s => ({ ...s, open: false }))}
          severity={snack.severity}
          variant="standard"
          sx={{ minWidth: 280 }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
