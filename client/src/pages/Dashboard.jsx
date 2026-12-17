import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { RefreshCw, CheckSquare, Calendar, FileText, StickyNote } from 'lucide-react';

import Greeting from '../components/dashboard/Greeting';
import PrioritiesCard from '../components/dashboard/PrioritiesCard';
import ScheduleCard from '../components/dashboard/ScheduleCard';
import QuickActions from '../components/dashboard/QuickActions';
import RecentNotes from '../components/dashboard/RecentNotes';
import RecentDocuments from '../components/dashboard/RecentDocuments';

/* ── Stat card ─────────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, accent }) {
  return (
    <div 
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-card)',
        borderRadius: 16,
        padding: '18px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
        cursor: 'default',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.borderColor = accent ? 'var(--color-brand)' : 'var(--color-border-strong)';
        e.currentTarget.style.boxShadow = 'var(--shadow-lg)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'none';
        e.currentTarget.style.borderColor = 'var(--color-border)';
        e.currentTarget.style.boxShadow = 'var(--shadow-card)';
      }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: 10, flexShrink: 0,
        background: accent ? 'var(--color-brand-soft)' : 'var(--color-surface-hover)',
        border: accent ? '1px solid rgba(232,80,2,0.22)' : '1px solid var(--color-border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: accent ? 'var(--color-brand)' : 'var(--color-text-secondary)',
      }}>
        <Icon size={18} strokeWidth={1.8} />
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.1 }}>{value}</div>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2, fontWeight: 500 }}>{label}</div>
      </div>
    </div>
  );
}

/* ── Skeleton ──────────────────────────────────────────────────── */
function SkeletonCard({ height = 'h-[380px]' }) {
  return (
    <div
      className={`w-full animate-pulse ${height}`}
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-card)', borderRadius: 18, padding: 28 }}
    >
      <div style={{ width: '35%', height: 16, background: 'var(--color-border)', borderRadius: 6, marginBottom: 20 }} />
      <div style={{ width: '100%', height: 1, background: 'var(--color-border)', marginBottom: 20 }} />
      <div style={{ width: '80%', height: 12, background: 'var(--color-border)', borderRadius: 6, marginBottom: 12 }} />
      <div style={{ width: '65%', height: 12, background: 'var(--color-border)', borderRadius: 6, marginBottom: 12 }} />
      <div style={{ width: '72%', height: 12, background: 'var(--color-border)', borderRadius: 6 }} />
    </div>
  );
}

/* ── Dashboard ─────────────────────────────────────────────────── */
export default function Dashboard() {
  const { user } = useAuth();

  const [data, setData] = useState({
    events: [],
    recentNotes: [],
    priorities: [],
    recentDocuments: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(false);
    try {
      const [dashRes, tasksRes, docsRes] = await Promise.all([
        api.get('/dashboard'),
        api.get('/tasks?limit=50'),
        api.get('/documents?limit=3'),
      ]);

      const dashData = dashRes.data.data;
      const tasksData = tasksRes.data.data;
      const docsData = docsRes.data.data.documents || docsRes.data.data;

      setData({
        events:          dashData.upcomingEvents || [],
        recentNotes:     (dashData.recentNotes || []).slice(0, 3),
        priorities:      tasksData.filter(t => t.status !== 'DONE'),
        recentDocuments: (Array.isArray(docsData) ? docsData : []).slice(0, 3),
      });
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  const handleTaskComplete = (taskId) =>
    setData(prev => ({ ...prev, priorities: prev.priorities.filter(t => t._id !== taskId) }));

  const handleMarkAllTasksDone = async () => {
    try {
      await Promise.all(data.priorities.map(t => api.put(`/tasks/${t._id}`, { status: 'DONE' })));
      setData(prev => ({ ...prev, priorities: [] }));
    } catch (e) { console.error(e); }
  };

  const handleDeleteAllTasks = async () => {
    if (!window.confirm('Delete all tasks in the priority list?')) return;
    try {
      await Promise.all(data.priorities.map(t => api.delete(`/tasks/${t._id}`)));
      setData(prev => ({ ...prev, priorities: [] }));
    } catch (e) { console.error(e); }
  };

  const todayEvents = data.events.filter(e => {
    const d = new Date(e.start || e.startTime);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  });

  return (
    <main style={{ minHeight: '100%', background: 'var(--color-bg)' }}>
      <div style={{
        width: '100%', maxWidth: 1400,
        margin: '0 auto',
        padding: '32px 28px 60px',
        display: 'flex', flexDirection: 'column', gap: 28,
      }}>

        {/* ── Greeting ── */}
        <Greeting name={user?.name} />

        {/* ── Stat row ── */}
        {!loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
            <StatCard icon={CheckSquare} label="Open Tasks"      value={data.priorities.length}      accent />
            <StatCard icon={Calendar}   label="Today's Events"  value={todayEvents.length}           />
            <StatCard icon={StickyNote} label="Recent Notes"    value={data.recentNotes.length}      />
            <StatCard icon={FileText}   label="Documents"       value={data.recentDocuments.length}  />
          </div>
        )}

        {/* ── Error ── */}
        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.20)',
            borderRadius: 12, padding: '14px 18px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span style={{ color: '#EF4444', fontSize: 14 }}>Couldn't load your dashboard.</span>
            <button
              onClick={fetchDashboardData}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                color: '#EF4444', background: 'transparent',
                border: '1px solid rgba(239,68,68,0.30)', borderRadius: 8,
                padding: '6px 12px', fontSize: 13, fontWeight: 500, cursor: 'pointer',
              }}
            >
              <RefreshCw size={13} /> Retry
            </button>
          </div>
        )}

        {/* ── Row 1: Tasks (2fr) + Schedule (1fr) ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', gap: 20 }}
          className="dashboard-row-1">
          {loading
            ? <><SkeletonCard height="h-[420px]" /><SkeletonCard height="h-[420px]" /></>
            : <>
                <PrioritiesCard
                  tasks={data.priorities}
                  onTaskComplete={handleTaskComplete}
                  onMarkAllDone={handleMarkAllTasksDone}
                  onDeleteAll={handleDeleteAllTasks}
                />
                <ScheduleCard events={data.events} />
              </>
          }
        </div>

        {/* ── Quick actions ── */}
        <QuickActions />

        {/* ── Row 2: Notes + Docs ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px,1fr))', gap: 20 }}>
          {loading
            ? <><SkeletonCard height="h-[300px]" /><SkeletonCard height="h-[300px]" /></>
            : <>
                <RecentNotes     notes={data.recentNotes}         />
                <RecentDocuments documents={data.recentDocuments} />
              </>
          }
        </div>

      </div>

      {/* Responsive grid fix */}
      <style>{`
        @media (max-width: 768px) {
          .dashboard-row-1 { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </main>
  );
}


