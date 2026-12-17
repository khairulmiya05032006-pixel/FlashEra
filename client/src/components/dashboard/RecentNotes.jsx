import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StickyNote, ArrowRight } from 'lucide-react';
import { getNoteTheme } from '../../utils/noteThemes';

export default function RecentNotes({ notes = [] }) {
  const navigate = useNavigate();

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      boxShadow: 'var(--shadow-card)',
      borderRadius: 18,
      padding: '24px 26px',
      height: '100%',
      minHeight: 320,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>
            Recent Notes
          </h2>
          {notes.length > 0 && (
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '3px 0 0' }}>
              {notes.length} note{notes.length !== 1 ? 's' : ''} saved
            </p>
          )}
        </div>
        <Link 
          to="/notes" 
          style={{
            fontSize: 11,
            color: 'var(--color-text-muted)',
            textDecoration: 'none',
            fontWeight: 500,
            background: 'var(--color-surface-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 6,
            padding: '4px 9px',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--color-brand)';
            e.currentTarget.style.borderColor = 'var(--color-brand)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--color-text-muted)';
            e.currentTarget.style.borderColor = 'var(--color-border)';
          }}
        >
          Notes →
        </Link>
      </div>

      <div style={{ height: 1, background: 'var(--color-border)', marginBottom: 16 }} />

      {/* Body */}
      {notes.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '24px 0' }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'var(--color-surface-secondary)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-text-muted)',
          }}>
            <StickyNote size={22} strokeWidth={1.5} />
          </div>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)', textAlign: 'center', margin: 0 }}>
            No notes yet.
          </p>
          <Link
            to="/notes"
            style={{
              padding: '7px 16px',
              borderRadius: 8,
              background: 'var(--color-surface-hover)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-text-primary)',
              fontWeight: 600,
              fontSize: 12,
              textDecoration: 'none',
              transition: 'background 0.15s ease',
            }}
          >
            + New Note
          </Link>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12 }}>
            {notes.map((note) => {
              const theme = getNoteTheme(note.color, note.colorType);

              return (
                <div
                  key={note._id}
                  onClick={() => navigate(`/notes/${note._id}`)}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    background: theme.gradient,
                    border: `1px solid ${theme.border}`,
                    borderRadius: '14px',
                    padding: '16px',
                    minHeight: 116,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 4px 16px -2px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.borderColor = theme.hoverBorder;
                    e.currentTarget.style.boxShadow = theme.hoverShadow;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'none';
                    e.currentTarget.style.borderColor = theme.border;
                    e.currentTarget.style.boxShadow = '0 4px 16px -2px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08)';
                  }}
                >
                  {/* Subtle top corner ambient glow */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '70%',
                      background: theme.borderGlow,
                      pointerEvents: 'none',
                    }}
                  />

                  <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{
                      fontWeight: 600,
                      fontSize: 13,
                      lineHeight: 1.35,
                      color: theme.text,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}>
                      {note.title || 'Untitled Note'}
                    </div>
                  </div>

                  <div style={{
                    position: 'relative',
                    zIndex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}>
                    <span style={{ fontSize: 10, color: theme.secondaryText, opacity: 0.9, fontWeight: 500 }}>
                      {new Date(note.updatedAt || Date.now()).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                    </span>
                    {note.tags && note.tags.length > 0 && (
                      <span style={{
                        fontSize: 9,
                        padding: '1px 6px',
                        borderRadius: 6,
                        background: theme.tagBg,
                        color: theme.text,
                        fontWeight: 500,
                      }}>
                        #{note.tags[0]}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end' }}>
            <Link
              to="/notes"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--color-brand)',
                textDecoration: 'none',
              }}
            >
              View all <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
