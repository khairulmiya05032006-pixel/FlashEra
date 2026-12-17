import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, Clock } from 'lucide-react';

export default function ScheduleCard({ events }) {
  const navigate = useNavigate();
  const now = new Date();

  // Split today vs upcoming
  const today = events.filter(e => {
    const d = new Date(e.startDate || e.start);
    return d.toDateString() === now.toDateString();
  });

  const displayEvents = today.length > 0 ? today : events.slice(0, 4);
  const title = today.length > 0 ? "Today's Schedule" : "Upcoming Events";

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
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>{title}</h2>
          {displayEvents.length > 0 && (
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: '3px 0 0' }}>
              {displayEvents.length} event{displayEvents.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>
        <Link to="/calendar" style={{
          fontSize: 11, color: 'var(--color-text-muted)', textDecoration: 'none', fontWeight: 500,
          background: 'var(--color-bg)', border: '1px solid var(--color-border)',
          borderRadius: 6, padding: '4px 9px',
        }}>
          Calendar →
        </Link>
      </div>

      <div style={{ height: 1, background: 'var(--color-border)', marginBottom: 16 }} />

      {/* Empty */}
      {displayEvents.length === 0 ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: '24px 0' }}>
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: 'var(--color-bg)', border: '1px solid var(--color-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)',
          }}>
            <CalendarDays size={22} strokeWidth={1.5} />
          </div>
          <p style={{ fontSize: 13, color: 'var(--color-text-muted)', textAlign: 'center', margin: 0 }}>
            Nothing scheduled yet.
          </p>
          <Link to="/calendar" style={{
            padding: '7px 16px', borderRadius: 8,
            background: 'var(--color-surface-hover)', border: '1px solid var(--color-border)',
            color: 'var(--color-text-primary)', fontWeight: 600, fontSize: 12, textDecoration: 'none',
          }}>
            + Add Event
          </Link>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {displayEvents.map((event) => {
            const start = new Date(event.startDate || event.start);
            const end   = new Date(event.endDate   || event.end || start);
            const isPast = end < now;
            const isLive = start <= now && now <= end;
            const timeStr = event.isAllDay
              ? 'All Day'
              : start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <div
                key={event._id}
                onClick={() => navigate(event.meetingCode ? `/meetings/${event.meetingCode}` : '/calendar')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 10px', borderRadius: 10,
                  border: '1px solid transparent',
                  opacity: isPast ? 0.45 : 1,
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
                onMouseEnter={e => { e.currentTarget.style.background='var(--color-surface-hover)'; e.currentTarget.style.borderColor='var(--color-border)'; }}
                onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='transparent'; }}
              >
                {/* Time block */}
                <div style={{
                  flexShrink: 0, minWidth: 46, textAlign: 'right',
                  fontSize: 11, fontWeight: 600, color: isLive ? 'var(--color-brand)' : 'var(--color-text-muted)',
                  fontVariantNumeric: 'tabular-nums',
                }}>
                  {timeStr}
                </div>

                {/* Live dot */}
                <div style={{
                  width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
                  background: isLive ? 'var(--color-brand)' : isPast ? 'var(--color-border)' : 'var(--color-text-muted)',
                  boxShadow: isLive ? '0 0 8px rgba(232,80,2,0.6)' : 'none',
                }} />

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: 13, fontWeight: isLive ? 600 : 500,
                    color: isLive ? 'var(--color-text-primary)' : 'var(--color-text-primary)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {event.title}
                  </div>
                  {(event.type || event.location) && (
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 1 }}>
                      {event.type}{event.location ? ` · ${event.location}` : ''}
                    </div>
                  )}
                </div>

                {/* Live badge */}
                {isLive && (
                  <div style={{
                    flexShrink: 0, fontSize: 9, fontWeight: 700, letterSpacing: '0.06em',
                    background: 'rgba(232,80,2,0.12)', color: 'var(--color-brand)',
                    border: '1px solid rgba(232,80,2,0.25)', borderRadius: 4, padding: '2px 6px',
                    textTransform: 'uppercase',
                  }}>
                    LIVE
                  </div>
                )}
              </div>
            );
          })}

          <div style={{ marginTop: 'auto', paddingTop: 14, borderTop: '1px solid var(--color-border)' }}>
            <Link to="/calendar" style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-brand)', textDecoration: 'none' }}>
              View calendar →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}




