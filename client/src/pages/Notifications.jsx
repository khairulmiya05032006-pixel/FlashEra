import React, { useState, useMemo } from 'react';
import {
  Bell,
  Search,
  CheckCheck,
  X,
  Filter,
  CheckSquare,
  CalendarDays,
  Video,
  FileText,
  Sparkles,
  Inbox,
} from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';
import NotificationItem from '../components/notifications/NotificationItem';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'task', label: 'Tasks', icon: CheckSquare },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'meeting', label: 'Meetings', icon: Video },
  { id: 'document', label: 'Documents', icon: FileText },
  { id: 'ai', label: 'AI', icon: Sparkles },
  { id: 'system', label: 'System', icon: Bell },
];

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter and search notifications locally for instant responsiveness
  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      // 1. Filter match
      if (activeFilter === 'unread' && item.read) return false;
      if (
        activeFilter !== 'all' &&
        activeFilter !== 'unread' &&
        (item.type || 'system').toLowerCase() !== activeFilter
      ) {
        return false;
      }

      // 2. Search query match
      if (searchQuery.trim()) {
        const query = searchQuery.trim().toLowerCase();
        const titleMatch = (item.title || '').toLowerCase().includes(query);
        const messageMatch = (item.message || '').toLowerCase().includes(query);
        const categoryMatch = (item.type || '').toLowerCase().includes(query);
        if (!titleMatch && !messageMatch && !categoryMatch) return false;
      }

      return true;
    });
  }, [notifications, activeFilter, searchQuery]);

  return (
    <div
      style={{
        width: '100%',
        maxWidth: 960,
        margin: '0 auto',
        padding: '28px 20px 48px',
      }}
    >
      {/* Page Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: 'var(--color-surface-secondary)',
              border: '1px solid var(--color-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--color-brand)',
            }}
          >
            <Bell size={20} strokeWidth={2} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <h1
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: 'var(--color-text-primary)',
                  margin: 0,
                  letterSpacing: '-0.01em',
                }}
              >
                Notifications
              </h1>
              {unreadCount > 0 && (
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--color-brand)',
                    background: 'var(--color-brand-soft)',
                    padding: '2px 9px',
                    borderRadius: 999,
                  }}
                >
                  {unreadCount} unread
                </span>
              )}
            </div>
            <p
              style={{
                fontSize: 13,
                color: 'var(--color-text-muted)',
                margin: '2px 0 0 0',
              }}
            >
              Stay updated on your workspace tasks, meetings, and activity.
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 10,
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-brand)',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--color-brand-soft)';
              e.currentTarget.style.borderColor = 'var(--color-brand)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--color-surface)';
              e.currentTarget.style.borderColor = 'var(--color-border)';
            }}
          >
            <CheckCheck size={16} />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      {/* Search & Filter Controls */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          marginBottom: 20,
        }}
      >
        {/* Search Bar - explicitly theme-safe */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            background: 'var(--color-surface-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 12,
            padding: '2px 14px',
            transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          }}
          className="focus-within:!border-[var(--color-brand)] focus-within:ring-2 focus-within:ring-[var(--color-focus-ring)]"
        >
          <Search
            size={16}
            style={{
              color: 'var(--color-text-muted)',
              flexShrink: 0,
              marginRight: 10,
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notifications..."
            aria-label="Search notifications"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              boxShadow: 'none',
              fontSize: 14,
              color: 'var(--color-text-primary)',
              padding: '10px 0',
              margin: 0,
            }}
            className="placeholder:text-[var(--color-text-muted)]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-text-muted)',
                cursor: 'pointer',
                padding: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.color = 'var(--color-text-primary)')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.color = 'var(--color-text-muted)')
              }
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            overflowX: 'auto',
            paddingBottom: 4,
            scrollbarWidth: 'none',
          }}
        >
          {FILTERS.map((f) => {
            const isActive = activeFilter === f.id;
            const Icon = f.icon;

            // Count for filter
            const count =
              f.id === 'all'
                ? notifications.length
                : f.id === 'unread'
                ? unreadCount
                : notifications.filter(
                    (n) => (n.type || 'system').toLowerCase() === f.id
                  ).length;

            return (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 14px',
                  borderRadius: 999,
                  fontSize: 13,
                  fontWeight: isActive ? 600 : 500,
                  background: isActive
                    ? 'var(--color-brand-soft)'
                    : 'var(--color-surface)',
                  border: `1px solid ${
                    isActive ? 'var(--color-brand)' : 'var(--color-border)'
                  }`,
                  color: isActive
                    ? 'var(--color-brand)'
                    : 'var(--color-text-secondary)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background =
                      'var(--color-surface-hover)';
                    e.currentTarget.style.color = 'var(--color-text-primary)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = 'var(--color-surface)';
                    e.currentTarget.style.color =
                      'var(--color-text-secondary)';
                  }
                }}
              >
                {Icon && <Icon size={13} />}
                <span>{f.label}</span>
                {count > 0 && (
                  <span
                    style={{
                      fontSize: 11,
                      padding: '1px 6px',
                      borderRadius: 999,
                      background: isActive
                        ? 'rgba(232, 80, 2, 0.2)'
                        : 'var(--color-surface-secondary)',
                      color: isActive
                        ? 'var(--color-brand)'
                        : 'var(--color-text-muted)',
                      fontWeight: 600,
                    }}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notifications Card */}
      <div
        style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 16,
          boxShadow: 'var(--shadow-card)',
          overflow: 'hidden',
        }}
      >
        {filteredNotifications.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '64px 24px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'var(--color-surface-secondary)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-text-muted)',
                marginBottom: 16,
              }}
            >
              <Inbox size={26} strokeWidth={1.75} />
            </div>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: 'var(--color-text-primary)',
                margin: '0 0 6px 0',
              }}
            >
              {searchQuery || activeFilter !== 'all'
                ? 'No matching notifications'
                : 'No notifications'}
            </h3>
            <p
              style={{
                fontSize: 13,
                color: 'var(--color-text-muted)',
                margin: 0,
                maxWidth: 360,
              }}
            >
              {searchQuery || activeFilter !== 'all'
                ? 'Try adjusting your search query or switching filters.'
                : "You're all caught up. New updates will appear here in real time."}
            </p>
          </div>
        ) : (
          <div>
            {filteredNotifications.map((n) => (
              <NotificationItem
                key={n._id}
                notification={n}
                compact={false}
                onMarkAsRead={markAsRead}
                onDelete={deleteNotification}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
