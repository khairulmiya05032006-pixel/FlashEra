import React from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, CheckCheck, Trash2 } from 'lucide-react';
import api from '../../services/api';

const PRIORITY_STYLE = {
  HIGH:   { bg: 'var(--color-brand-soft)',   color: 'var(--color-brand)',  dot: 'var(--color-brand)'  },
  MEDIUM: { bg: 'rgba(245,158,11,0.10)', color: '#F59E0B',  dot: '#F59E0B'  },
  LOW:    { bg: 'rgba(100,100,100,0.12)', color: 'var(--color-text-secondary)', dot: 'var(--color-text-muted)'  },
};

export default function PrioritiesCard({ tasks, onTaskComplete, onMarkAllDone, onDeleteAll }) {
  const sorted = [...tasks].sort((a, b) => {
    const now = new Date();
    const aD = a.dueDate ? new Date(a.dueDate) : null;
    const bD = b.dueDate ? new Date(b.dueDate) : null;
    if (aD && aD < now && !(bD && bD < now)) return -1;
    if (!(aD && aD < now) && bD && bD < now) return 1;
    if (aD && bD) return aD - bD;
    if (aD) return -1; if (bD) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const display  = sorted.slice(0, 6);
  const overflow = sorted.length - 6;

  const handleComplete = async (id) => {
    try { await api.put(`/tasks/${id}`, { status: 'DONE' }); onTaskComplete(id); }
    catch (e) { console.error(e); }
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      background: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-card)',
      borderRadius: 18, padding: '24px 26px',
      height: '100%', minHeight: 360,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>Today's Priorities</h2>
          {tasks.length > 0 && (
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '3px 0 0' }}>
              {tasks.length} task{tasks.length !== 1 ? 's' : ''} remaining
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={onMarkAllDone} title="Mark all done"
            style={{
              padding: '6px', borderRadius: 8, border: '1px solid var(--color-border)',
              background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color='#22C55E'; e.currentTarget.style.borderColor='rgba(34,197,94,0.3)'; e.currentTarget.style.background='rgba(34,197,94,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.color='var(--color-text-muted)'; e.currentTarget.style.borderColor='var(--color-border)'; e.currentTarget.style.background='transparent'; }}
          >
            <CheckCheck size={15} />
          </button>
          <button
            onClick={onDeleteAll} title="Delete all"
            style={{
              padding: '6px', borderRadius: 8, border: '1px solid var(--color-border)',
              background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer',
              display: 'flex', alignItems: 'center', transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color='#EF4444'; e.currentTarget.style.borderColor='rgba(239,68,68,0.3)'; e.currentTarget.style.background='rgba(239,68,68,0.08)'; }}
            onMouseLeave={e => { e.currentTarget.style.color='var(--color-text-muted)'; e.currentTarget.style.borderColor='var(--color-border)'; e.currentTarget.style.background='transparent'; }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'var(--color-border)', marginBottom: 16 }} />

      {/* Empty state */}
      {sorted.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px 0', gap: 14 }}>
          <div style={{
            width: 52, height: 52, borderRadius: '50%',
            background: 'var(--color-bg)', border: '1px solid var(--color-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--color-text-muted)',
          }}>
            <CheckCircle2 size={24} strokeWidth={1.5} />
          </div>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)', textAlign: 'center', margin: 0 }}>
            All clear — no open tasks.
          </p>
          <Link to="/tasks" style={{
            padding: '8px 18px', borderRadius: 8,
            background: 'var(--color-brand)', color: '#FFFFFF',
            fontWeight: 600, fontSize: 13, textDecoration: 'none',
            transition: 'background 0.15s',
          }}>
            + New Task
          </Link>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {display.map(task => {
              const due = task.dueDate ? new Date(task.dueDate) : null;
              const overdue = due && due < new Date();
              const ps = PRIORITY_STYLE[task.priority] || PRIORITY_STYLE.MEDIUM;

              return (
                <div key={task._id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 10px', borderRadius: 10,
                  border: '1px solid transparent',
                  transition: 'all 0.15s',
                  cursor: 'default',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background='var(--color-surface-hover)'; e.currentTarget.style.borderColor='var(--color-border)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='transparent'; }}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => handleComplete(task._id)}
                    style={{
                      width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                      border: '1.5px solid var(--color-text-muted)', background: 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor='var(--color-brand)'; e.currentTarget.style.background='var(--color-brand-soft)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor='var(--color-text-muted)'; e.currentTarget.style.background='transparent'; }}
                  >
                    <Check size={10} style={{ color: 'var(--color-brand)', opacity: 0 }}
                      onMouseEnter={e => e.currentTarget.style.opacity='1'}
                      onMouseLeave={e => e.currentTarget.style.opacity='0'}
                    />
                  </button>

                  {/* Priority dot */}
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: ps.dot, flexShrink: 0 }} />

                  {/* Title + due */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {task.title}
                    </div>
                    {due && (
                      <div style={{ fontSize: 11, marginTop: 1, color: overdue ? '#EF4444' : 'var(--color-text-muted)' }}>
                        {overdue ? '⚠ Overdue · ' : ''}{due.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    )}
                  </div>

                  {/* Badge */}
                  <div style={{
                    flexShrink: 0, fontSize: 10, fontWeight: 700, letterSpacing: '0.04em',
                    padding: '2px 7px', borderRadius: 5,
                    background: ps.bg, color: ps.color,
                  }}>
                    {task.priority}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
              {overflow > 0 ? `+${overflow} more` : ''}
            </span>
            <Link to="/tasks" style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-brand)', textDecoration: 'none' }}>
              View all →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}




