import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { 
  Plus, Search, Check, CheckCircle2, CheckCheck, Clock, LayoutGrid, Calendar, ListTodo, AlertCircle, ChevronLeft, ChevronRight, X, Trash2, Edit3 
} from 'lucide-react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert } from '@mui/material';
import api from '../services/api';
import { ModalHeader, FlashDatePicker, FormInput, FormTextarea, ModalFooter } from '../components/common/ModalComponents';
import { CheckSquare } from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'TODO',        label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DONE',        label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { value: 'LOW',    label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH',   label: 'High' }
];

const PRIORITY_STYLE = {
  HIGH:   { dot: 'var(--color-brand)', text: 'var(--color-brand)', bg: 'rgba(255,102,0,0.10)' },
  MEDIUM: { dot: '#F59E0B', text: '#F59E0B', bg: 'rgba(245,158,11,0.10)' },
  LOW:    { dot: 'var(--color-text-muted)', text: 'var(--color-text-muted)', bg: 'rgba(148,163,184,0.10)' },
  DEFAULT:{ dot: 'var(--color-text-muted)', text: 'var(--color-text-muted)', bg: 'var(--color-surface-hover)' }
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const getLocalYYYYMMDD = (d) => {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const normalizeDate = (dateVal) => {
  if (!dateVal) return null;
  const datePart = typeof dateVal === 'string' ? dateVal.split('T')[0] : getLocalYYYYMMDD(dateVal);
  const [year, month, day] = datePart.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const isSameCalendarDate = (d1, d2) => {
  if (!d1 || !d2) return false;
  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate();
};

const getStartOfWeek = (date) => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = d.getDate() - day;
  return new Date(d.setDate(diff));
};

// ─── Component: ActivityOverview ──────────────────────────────────────────────
const ActivityOverview = ({ tasks }) => {
  const stats = useMemo(() => {
    const now = new Date();
    return {
      total: tasks.length,
      inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
      completed: tasks.filter(t => t.status === 'DONE').length,
      overdue: tasks.filter(t => {
        if (!t.dueDate || t.status === 'DONE') return false;
        const normDue = normalizeDate(t.dueDate);
        const normNow = normalizeDate(now);
        return normDue < normNow;
      }).length
    };
  }, [tasks]);

  const Card = ({ title, value, icon: Icon, accent }) => (
    <div style={{
      background: 'var(--color-surface-elevated)',
      border: '1px solid var(--color-border)',
      borderRadius: 16,
      padding: '20px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-muted)', marginBottom: 4 }}>{title}</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1 }}>{value.toString().padStart(2, '0')}</div>
      </div>
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: accent ? 'rgba(255,102,0,0.10)' : 'var(--color-surface-hover)',
        border: accent ? '1px solid rgba(255,102,0,0.2)' : '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: accent ? 'var(--color-brand)' : 'var(--color-text-muted)',
      }}>
        <Icon size={20} strokeWidth={1.8} />
      </div>
    </div>
  );

  return (
    <div style={{ marginBottom: 40 }}>
      <h2 style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 16, paddingLeft: 4 }}>Activity Overview</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <Card title="Total Tasks" value={stats.total} icon={LayoutGrid} />
        <Card title="In Progress" value={stats.inProgress} icon={Clock} accent={stats.inProgress > 0} />
        <Card title="Completed" value={stats.completed} icon={CheckCircle2} />
        <Card title="Overdue" value={stats.overdue} icon={AlertCircle} accent={stats.overdue > 0} />
      </div>
    </div>
  );
};

// ─── Component: TaskRow ─────────────────────────────────────────────────────
const TaskRow = ({ task, toggleStatus, openModal, onDeleteClick }) => {
  const isOverdue = task.dueDate && normalizeDate(task.dueDate) < normalizeDate(new Date()) && task.status !== 'DONE';
  const isDone = task.status === 'DONE';
  const ps = PRIORITY_STYLE[task.priority || 'MEDIUM'] || PRIORITY_STYLE.DEFAULT;

  return (
    <div 
      onClick={() => openModal(task)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '14px 18px',
        background: 'var(--color-surface-elevated)',
        border: '1px solid var(--color-border)',
        borderRadius: 14,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        opacity: isDone ? 0.6 : 1,
        gap: 16
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-border-strong)'; e.currentTarget.style.background = 'var(--color-surface-hover)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.background = 'var(--color-surface-elevated)'; }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1, minWidth: 0 }}>
        <button 
          onClick={(e) => { e.stopPropagation(); toggleStatus(task); }}
          style={{
            width: 22, height: 22, borderRadius: 6, flexShrink: 0,
            border: isDone ? 'none' : '1.5px solid var(--color-text-muted)',
            background: isDone ? 'var(--color-brand)' : 'transparent',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s',
            cursor: 'pointer'
          }}
          onMouseEnter={e => { if (!isDone) { e.currentTarget.style.borderColor = 'var(--color-brand)'; e.currentTarget.style.background = 'rgba(255,102,0,0.1)'; } }}
          onMouseLeave={e => { if (!isDone) { e.currentTarget.style.borderColor = 'var(--color-text-muted)'; e.currentTarget.style.background = 'transparent'; } }}
        >
          <Check size={12} style={{ color: isDone ? 'var(--color-bg)' : 'var(--color-brand)', opacity: isDone ? 1 : 0, transition: 'opacity 0.15s' }}
            onMouseEnter={e => { if(!isDone) e.currentTarget.style.opacity = '1'; }}
            onMouseLeave={e => { if(!isDone) e.currentTarget.style.opacity = '0'; }}
          />
        </button>
        
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 500, color: isDone ? 'var(--color-text-muted)' : 'var(--color-text-primary)', textDecoration: isDone ? 'line-through' : 'none', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {task.title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4, flexWrap: 'wrap' }}>
            {task.dueDate && (
              <div style={{ fontSize: 12, color: isOverdue ? '#EF4444' : 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4, fontWeight: isOverdue ? 600 : 400 }}>
                <Calendar size={12} />
                {isOverdue ? 'Overdue · ' : ''}{new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </div>
            )}
            {task.status === 'IN_PROGRESS' && (
              <div style={{ fontSize: 12, color: '#F59E0B', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
                <Clock size={12} /> In Progress
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: ps.dot }}></div>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 500 }}>{task.priority || 'MEDIUM'}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <button onClick={(e) => { e.stopPropagation(); onDeleteClick(task._id); }} title="Delete Task" 
          style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'transparent', border: '1px solid transparent',
            color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'all 0.2s'
          }}
          onMouseEnter={e => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)'; }}
          onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
};


// ─── Component: WeeklyTaskTimeline ────────────────────────────────────────────
const WeeklyTaskTimeline = ({ tasks, openModal }) => {
  const [weekOffset, setWeekOffset] = useState(0);

  const { startOfWeek, days, groupedTasks } = useMemo(() => {
    const today = new Date();
    today.setDate(today.getDate() + (weekOffset * 7));
    const start = getStartOfWeek(today);
    
    const d = Array.from({length: 7}).map((_, i) => {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      return date;
    });

    const endOfWeek = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);

    const wTasks = tasks.filter(t => {
      if (!t.dueDate) return false;
      const tDate = normalizeDate(t.dueDate);
      return tDate >= start && tDate < endOfWeek;
    });

    const grouped = {};
    wTasks.forEach(t => {
      const tDate = normalizeDate(t.dueDate);
      const key = `${tDate.getFullYear()}-${tDate.getMonth()}-${tDate.getDate()}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(t);
    });

    return { startOfWeek: start, days: d, groupedTasks: grouped };
  }, [weekOffset, tasks]);

  return (
    <div style={{ marginBottom: 40 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 16, paddingLeft: 4 }}>
        <h2 style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>Timeline of the Week</h2>
        
        <div style={{ display: 'flex', alignItems: 'center', background: 'var(--color-surface-elevated)', border: '1px solid var(--color-border)', borderRadius: 8, overflow: 'hidden' }}>
          <button onClick={() => setWeekOffset(w => w - 1)} style={{ background: 'transparent', border: 'none', borderRight: '1px solid var(--color-border)', padding: '6px 12px', color: 'var(--color-text-muted)', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.color='var(--color-brand)'} onMouseLeave={e => e.currentTarget.style.color='var(--color-text-muted)'}>
            <ChevronLeft size={16} strokeWidth={2.5} />
          </button>
          <button onClick={() => setWeekOffset(0)} style={{ background: 'transparent', border: 'none', padding: '6px 16px', fontSize: 11, fontWeight: 700, color: 'var(--color-text-primary)', cursor: 'pointer', textTransform: 'uppercase' }} onMouseEnter={e => e.currentTarget.style.color='var(--color-brand)'} onMouseLeave={e => e.currentTarget.style.color='var(--color-text-primary)'}>
            TODAY
          </button>
          <button onClick={() => setWeekOffset(w => w + 1)} style={{ background: 'transparent', border: 'none', borderLeft: '1px solid var(--color-border)', padding: '6px 12px', color: 'var(--color-text-muted)', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.color='var(--color-brand)'} onMouseLeave={e => e.currentTarget.style.color='var(--color-text-muted)'}>
            <ChevronRight size={16} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div style={{ background: 'var(--color-surface-elevated)', border: '1px solid var(--color-border)', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ overflowX: 'auto', paddingBottom: 8 }}>
          <div style={{ minWidth: 800, display: 'flex' }}>
            {days.map((day, i) => {
              const isToday = isSameCalendarDate(day, new Date());
              const dayKey = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
              const dayTasks = groupedTasks[dayKey] || [];
              
              return (
                <div key={i} style={{ flex: 1, borderRight: i < 6 ? '1px solid var(--color-border)' : 'none', minHeight: 280, display: 'flex', flexDirection: 'column' }}>
                  {/* Header */}
                  <div style={{ padding: '16px 10px', textAlign: 'center', borderBottom: '1px solid var(--color-border)', background: isToday ? 'rgba(255,102,0,0.05)' : 'transparent', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 500, color: isToday ? 'var(--color-brand)' : 'var(--color-text-muted)' }}>
                      {day.toLocaleDateString(undefined, { weekday: 'short' })}
                    </span>
                    <span style={{ width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: isToday ? 700 : 500, background: isToday ? 'var(--color-brand)' : 'transparent', color: isToday ? 'var(--color-bg)' : 'var(--color-text-primary)' }}>
                      {day.getDate()}
                    </span>
                  </div>
                  
                  {/* Tasks */}
                  <div style={{ flex: 1, padding: 8, display: 'flex', flexDirection: 'column', gap: 8, background: isToday ? 'rgba(255,102,0,0.02)' : 'transparent' }}>
                    {dayTasks.map(task => {
                      const isDone = task.status === 'DONE';
                      const pColors = PRIORITY_STYLE[task.priority || 'MEDIUM'] || PRIORITY_STYLE.DEFAULT;
                      return (
                        <div 
                          key={task._id} 
                          onClick={() => openModal(task)}
                          style={{
                            padding: '10px 12px', borderRadius: 10,
                            border: '1px solid var(--color-border)', background: 'var(--color-sidebar)',
                            cursor: 'pointer', transition: 'all 0.2s',
                            opacity: isDone ? 0.5 : 1
                          }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-brand)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px var(--shadow-card)'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border)'; e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
                        >
                          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text-primary)', lineHeight: 1.3, marginBottom: 8, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                            {task.title}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: pColors.dot }}></div>
                            {isDone && <Check size={12} color="var(--color-text-muted)" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Component: AllTasks ──────────────────────────────────────────────────────
const AllTasks = ({ tasks, toggleStatus, openModal, onDeleteClick, search, setSearch, statusFilter, setStatusFilter }) => {
  return (
    <div style={{ marginBottom: 40 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 16, paddingLeft: 4 }}>
        <h2 style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', margin: 0 }}>All Tasks</h2>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search tasks..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: 220, background: 'var(--color-surface-elevated)', border: '1px solid var(--color-border)', borderRadius: 8,
                padding: '8px 16px 8px 36px', fontSize: 13, color: 'var(--color-text-primary)', outline: 'none', transition: 'border-color 0.2s'
              }}
              onFocus={e => e.target.style.borderColor = 'var(--color-brand)'}
              onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              appearance: 'none', background: 'var(--color-surface-elevated)', border: '1px solid var(--color-border)', borderRadius: 8,
              padding: '8px 32px 8px 16px', fontSize: 13, color: 'var(--color-text-primary)', outline: 'none', cursor: 'pointer', transition: 'border-color 0.2s'
            }}
            onFocus={e => e.target.style.borderColor = 'var(--color-brand)'}
            onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {tasks.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 0', background: 'var(--color-surface-elevated)', border: '1px solid var(--color-border)', borderRadius: 16 }}>
            <ListTodo size={32} color="var(--color-text-muted)" style={{ marginBottom: 16 }} />
            <p style={{ fontSize: 14, color: 'var(--color-text-muted)', margin: 0 }}>No tasks match your filters.</p>
          </div>
        ) : (
          tasks.map(task => (
            <TaskRow key={task._id} task={task} toggleStatus={toggleStatus} openModal={openModal} onDeleteClick={onDeleteClick} />
          ))
        )}
      </div>
    </div>
  );
};


// ─── Main Tasks Page ──────────────────────────────────────────────────────────
export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Dialog & Form
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('TODO');
  const [priority, setPriority] = useState('MEDIUM');
  const [dueDate, setDueDate] = useState('');

  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

  const showSnack = (msg, sev = 'success') => setSnack({ open: true, message: msg, severity: sev });

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.data || []);
    } catch {
      showSnack('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const matchSearch = t.title.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter ? t.status === statusFilter : true;
      return matchSearch && matchStatus;
    });
  }, [tasks, search, statusFilter]);

  // Actions
  const openModal = (task = null) => {
    if (task) {
      setEditingTask(task);
      setTitle(task.title);
      setDescription(task.description || '');
      setStatus(task.status);
      setPriority(task.priority || 'MEDIUM');
      setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '');
    } else {
      setEditingTask(null);
      setTitle('');
      setDescription('');
      setStatus('TODO');
      setPriority('MEDIUM');
      setDueDate('');
    }
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditingTask(null); };

  const handleMarkAllDone = async () => {
    try {
      const incomplete = tasks.filter(t => t.status !== 'DONE');
      if (incomplete.length === 0) return;
      
      // Optimistically update
      setTasks(prev => prev.map(t => ({ ...t, status: 'DONE' })));
      
      await Promise.all(incomplete.map(t => api.put(`/tasks/${t._id}`, { status: 'DONE' })));
      showSnack(`Marked ${incomplete.length} tasks as done`);
    } catch {
      fetchTasks();
      showSnack('Failed to update all tasks', 'error');
    }
  };

  const handleDeleteAllConfirm = async () => {
    if (window.confirm('Are you sure you want to delete ALL tasks? This action cannot be undone.')) {
      try {
        await Promise.all(tasks.map(t => api.delete(`/tasks/${t._id}`)));
        setTasks([]);
        showSnack('All tasks deleted');
      } catch {
        fetchTasks();
        showSnack('Failed to delete all tasks', 'error');
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) { setFormError('Title is required'); return; }
    setSaving(true);
    setFormError('');
    try {
      const payload = { title: title.trim(), description, status, priority, dueDate: dueDate || undefined };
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

  const toggleStatus = async (task) => {
    const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    // Optimistic UI update
    setTasks(prev => prev.map(t => t._id === task._id ? { ...t, status: newStatus } : t));
    try {
      await api.put(`/tasks/${task._id}`, { status: newStatus });
    } catch {
      // Revert on failure
      setTasks(prev => prev.map(t => t._id === task._id ? { ...t, status: task.status } : t));
      showSnack('Failed to update task', 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--color-bg)' }}>
        <div style={{ width: 32, height: 32, border: '3px solid var(--color-border)', borderTopColor: 'var(--color-brand)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ width: '100%', maxWidth: 1200, margin: '0 auto', padding: '32px 24px', background: 'var(--color-bg)', minHeight: '100vh' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24, marginBottom: 40 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text-primary)', letterSpacing: '-0.02em', margin: 0 }}>Tasks</h1>
          <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginTop: 4, margin: 0 }}>Organize, prioritize, and complete your work.</p>
        </div>
        <div style={{ display: 'flex', itemsCenter: 'center', gap: 12 }}>
          <button onClick={handleMarkAllDone} title="Mark All Done" style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid var(--color-border)', background: 'var(--color-surface-elevated)', color: 'var(--color-text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }} onMouseEnter={e => { e.currentTarget.style.color='#22C55E'; e.currentTarget.style.borderColor='rgba(34,197,94,0.3)'; e.currentTarget.style.background='rgba(34,197,94,0.1)'; }} onMouseLeave={e => { e.currentTarget.style.color='var(--color-text-muted)'; e.currentTarget.style.borderColor='var(--color-border)'; e.currentTarget.style.background='var(--color-surface-elevated)'; }}>
            <CheckCheck size={18} />
          </button>
          <button onClick={handleDeleteAllConfirm} title="Delete All" style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid var(--color-border)', background: 'var(--color-surface-elevated)', color: 'var(--color-text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: 'all 0.2s' }} onMouseEnter={e => { e.currentTarget.style.color='#EF4444'; e.currentTarget.style.borderColor='rgba(239,68,68,0.3)'; e.currentTarget.style.background='rgba(239,68,68,0.1)'; }} onMouseLeave={e => { e.currentTarget.style.color='var(--color-text-muted)'; e.currentTarget.style.borderColor='var(--color-border)'; e.currentTarget.style.background='var(--color-surface-elevated)'; }}>
            <Trash2 size={18} />
          </button>
          <button onClick={() => openModal()} style={{ padding: '8px 20px', borderRadius: 10, background: 'var(--color-brand)', color: '#FFFFFF', fontWeight: 600, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, border: 'none', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background='var(--color-brand-hover)'} onMouseLeave={e => e.currentTarget.style.background='var(--color-brand)'}>
            <Plus size={18} /> New Task
          </button>
        </div>
      </div>

      <ActivityOverview tasks={tasks} />
      
      <WeeklyTaskTimeline tasks={tasks} openModal={openModal} />
      
      <AllTasks 
        tasks={filteredTasks} 
        toggleStatus={toggleStatus} 
        openModal={openModal} 
        onDeleteClick={setDeleteId}
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      {/* Redesigned Task Modal with Theme-Aware FlashEra Components */}
      <Dialog 
        open={showModal} 
        onClose={closeModal} 
        maxWidth="sm" 
        fullWidth 
        PaperProps={{ 
          sx: { 
            bgcolor: 'var(--color-surface)', 
            backgroundImage: 'none', 
            border: '1px solid var(--color-border)', 
            borderRadius: '20px',
            boxShadow: 'var(--shadow-xl)',
            maxHeight: 'calc(100vh - 48px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            margin: '24px auto',
          } 
        }}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 48px)', overflow: 'hidden', margin: 0 }}>
          <ModalHeader 
            icon={CheckSquare}
            title={editingTask ? 'Edit Task' : 'New Task'}
            onClose={closeModal}
          />
          
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            padding: '18px 24px',
            overflowY: 'auto',
            flex: 1,
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--color-border) transparent',
          }}>
            {/* Title field */}
            <FormInput 
              label="Task title"
              required
              autoFocus
              placeholder="Enter task title..."
              value={title}
              onChange={e => { setTitle(e.target.value); setFormError(''); }}
              error={!!formError}
            />
            {formError && (
              <span style={{ color: 'var(--color-error)', fontSize: 12, marginTop: -14, display: 'flex', alignItems: 'center', gap: 4 }}>
                <AlertCircle size={13} /> {formError}
              </span>
            )}

            {/* Description field */}
            <FormTextarea 
              label="Description"
              placeholder="Optional details or context..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
            />

            {/* Status & Priority Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
              {/* Status */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', letterSpacing: '0.01em' }}>
                  Status
                </label>
                <div style={{ position: 'relative' }}>
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                    style={{
                      width: '100%',
                      height: 44,
                      padding: '0 14px',
                      borderRadius: 10,
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-text-primary)',
                      fontSize: 14,
                      outline: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = 'var(--color-brand)';
                      e.target.style.boxShadow = '0 0 0 3px var(--color-focus-ring)';
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = 'var(--color-border)';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    {STATUS_OPTIONS.map(o => (
                      <option key={o.value} value={o.value} style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Priority with subtle color indicator dot */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', letterSpacing: '0.01em' }}>
                  Priority
                </label>
                <div style={{ position: 'relative' }}>
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value)}
                    style={{
                      width: '100%',
                      height: 44,
                      padding: '0 14px',
                      borderRadius: 10,
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-text-primary)',
                      fontSize: 14,
                      outline: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = 'var(--color-brand)';
                      e.target.style.boxShadow = '0 0 0 3px var(--color-focus-ring)';
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = 'var(--color-border)';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    <option value="LOW" style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}>● Low</option>
                    <option value="MEDIUM" style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}>● Medium</option>
                    <option value="HIGH" style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}>● High</option>
                  </select>
                </div>
              </div>
            </div>

            {/* FlashEra Custom Date Picker for Due Date */}
            <div>
              <FlashDatePicker 
                label="Due date"
                value={dueDate}
                onChange={setDueDate}
                placeholder="Select due date"
              />
            </div>
          </div>

          <ModalFooter 
            onCancel={closeModal}
            submitLabel={editingTask ? 'Save Changes' : 'Save Task'}
            isSubmitting={saving}
            onDelete={editingTask ? () => { closeModal(); setDeleteId(editingTask._id); } : undefined}
            deleteLabel="Delete"
          />
        </form>
      </Dialog>

      <Dialog open={!!deleteId} onClose={() => setDeleteId(null)} maxWidth="xs" fullWidth PaperProps={{ sx: { bgcolor: 'var(--color-surface-elevated)', backgroundImage: 'none', border: '1px solid var(--color-border)', borderRadius: 3 } }}>
        <DialogTitle sx={{ color: 'var(--color-text-primary)', fontWeight: 600, borderBottom: '1px solid var(--color-border)' }}>Delete Task?</DialogTitle>
        <DialogContent sx={{ pt: '24px !important' }}>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 14, margin: 0 }}>This action cannot be undone. Are you sure?</p>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 2, borderTop: '1px solid var(--color-border)' }}>
          <button onClick={() => setDeleteId(null)} disabled={deleting} style={{ padding: '8px 16px', borderRadius: 8, color: 'var(--color-text-primary)', background: 'transparent', border: 'none', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>Cancel</button>
          <button onClick={handleDeleteConfirm} disabled={deleting} style={{ padding: '8px 20px', borderRadius: 8, background: '#EF4444', color: 'var(--color-text-primary)', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', opacity: deleting ? 0.5 : 1 }}>
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={() => setSnack(s => ({ ...s, open: false }))} severity={snack.severity} sx={{ bgcolor: 'var(--color-surface-elevated)', color: 'var(--color-text-primary)', border: '1px solid var(--color-border)' }}>
          {snack.message}
        </Alert>
      </Snackbar>
    </div>
  );
}







