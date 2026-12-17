import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, StickyNote, Video, UploadCloud, MessageSquare } from 'lucide-react';

const ACTIONS = [
  { label: 'New Task',     icon: Plus,         path: '/tasks',     accent: true },
  { label: 'New Note',     icon: StickyNote,   path: '/notes'      },
  { label: 'New Meeting',  icon: Video,        path: '/meetings'   },
  { label: 'Upload Doc',   icon: UploadCloud,  path: '/documents'  },
  { label: 'AI Chat',      icon: MessageSquare,path: '/chat'       },
];

function ActionBtn({ label, icon: Icon, onClick, accent }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        height: 64,
        background: hov
          ? (accent ? 'var(--color-brand)' : 'var(--color-surface-hover)')
          : 'var(--color-surface)',
        border: `1px solid ${hov ? (accent ? 'var(--color-brand)' : 'var(--color-border-strong)') : 'var(--color-border)'}`,
        borderRadius: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        cursor: 'pointer',
        transform: hov ? 'translateY(-2px)' : 'none',
        transition: 'all 0.18s ease',
        boxShadow: hov && accent ? '0 6px 20px rgba(232,80,2,0.22)' : (hov ? 'var(--shadow-card)' : 'none'),
        outline: 'none',
      }}
    >
      <div style={{
        width: 30, height: 30, borderRadius: 8,
        background: hov
          ? (accent ? 'rgba(255,255,255,0.18)' : 'var(--color-brand-soft)')
          : 'var(--color-surface-secondary)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: hov ? (accent ? '#FFFFFF' : 'var(--color-brand)') : 'var(--color-text-secondary)',
        transition: 'all 0.18s',
      }}>
        <Icon size={15} strokeWidth={2} />
      </div>
      <span style={{
        fontSize: 13, fontWeight: 600,
        color: hov ? (accent ? '#FFFFFF' : 'var(--color-text-primary)') : 'var(--color-text-secondary)',
        transition: 'color 0.18s',
      }}>
        {label}
      </span>
    </button>
  );
}

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <div>
      <h3 style={{
        fontSize: 11, fontWeight: 600, letterSpacing: '0.10em', textTransform: 'uppercase',
        color: 'var(--color-text-muted)', marginBottom: 12, paddingLeft: 2,
      }}>
        Quick Actions
      </h3>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 10,
      }}>
        {ACTIONS.map((a, i) => (
          <ActionBtn
            key={i}
            label={a.label}
            icon={a.icon}
            accent={a.accent}
            onClick={() => navigate(a.path)}
          />
        ))}
      </div>
    </div>
  );
}



