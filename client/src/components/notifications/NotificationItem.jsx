import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  CalendarDays,
  Video,
  FileText,
  StickyNote,
  Sparkles,
  Bell,
  Shield,
  Check,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/timeAgo';

// Category icon & subtle container styling configuration
const CATEGORY_CONFIG = {
  task: {
    icon: CheckSquare,
    bg: 'rgba(59, 130, 246, 0.12)',
    color: '#3B82F6',
    defaultRoute: '/tasks',
  },
  calendar: {
    icon: CalendarDays,
    bg: 'rgba(139, 92, 246, 0.12)',
    color: '#8B5CF6',
    defaultRoute: '/calendar',
  },
  meeting: {
    icon: Video,
    bg: 'rgba(16, 185, 129, 0.12)',
    color: '#10B981',
    defaultRoute: '/meetings',
  },
  document: {
    icon: FileText,
    bg: 'rgba(245, 158, 11, 0.12)',
    color: '#F59E0B',
    defaultRoute: '/documents',
  },
  note: {
    icon: StickyNote,
    bg: 'rgba(234, 179, 8, 0.12)',
    color: '#EAB308',
    defaultRoute: '/notes',
  },
  ai: {
    icon: Sparkles,
    bg: 'rgba(232, 80, 2, 0.12)',
    color: '#E85002',
    defaultRoute: '/chat',
  },
  system: {
    icon: Bell,
    bg: 'rgba(100, 116, 139, 0.12)',
    color: '#64748B',
    defaultRoute: '/',
  },
};

export default function NotificationItem({
  notification,
  onMarkAsRead,
  onDelete,
  onClosePopover,
  compact = false,
}) {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  const type = (notification.type || 'system').toLowerCase();
  const config = CATEGORY_CONFIG[type] || CATEGORY_CONFIG.system;
  const IconComponent = config.icon;
  const isUnread = !notification.read;

  const handleClick = (e) => {
    // If clicking action buttons, don't trigger row click
    if (e.target.closest('button')) return;

    if (isUnread && onMarkAsRead) {
      onMarkAsRead(notification._id);
    }

    if (onClosePopover) {
      onClosePopover();
    }

    const targetRoute = notification.link || config.defaultRoute;
    if (targetRoute) {
      navigate(targetRoute);
    }
  };

  const handleMarkAsReadClick = (e) => {
    e.stopPropagation();
    if (onMarkAsRead) {
      onMarkAsRead(notification._id);
    }
  };

  const handleDeleteClick = (e) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(notification._id);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick(e);
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: compact ? 10 : 12,
        padding: compact ? '12px 14px' : '14px 16px',
        background: isHovered
          ? 'var(--color-surface-hover)'
          : isUnread
          ? 'var(--color-surface-selected)'
          : 'transparent',
        borderBottom: '1px solid var(--color-border)',
        cursor: 'pointer',
        transition: 'background-color 0.15s ease',
        position: 'relative',
        textDecoration: 'none',
        outline: 'none',
      }}
      className="fe-notification-row group"
    >
      {/* Category Icon Container */}
      <div
        style={{
          width: compact ? 34 : 38,
          height: compact ? 34 : 38,
          borderRadius: 10,
          background: config.bg,
          color: config.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: 1,
          transition: 'transform 0.15s ease',
        }}
      >
        <IconComponent size={compact ? 16 : 18} strokeWidth={2} />
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Title and Timestamp / Unread indicator */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              minWidth: 0,
              flex: 1,
            }}
          >
            {isUnread && (
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: 'var(--color-brand)',
                  flexShrink: 0,
                  display: 'inline-block',
                }}
                aria-label="Unread"
              />
            )}
            <span
              style={{
                fontSize: 13,
                fontWeight: isUnread ? 600 : 500,
                color: 'var(--color-text-primary)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {notification.title}
            </span>
          </div>

          {/* Timestamp or Hover Actions */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              flexShrink: 0,
            }}
          >
            {isHovered ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                {isUnread && (
                  <button
                    onClick={handleMarkAsReadClick}
                    title="Mark as read"
                    aria-label="Mark as read"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 6,
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      color: 'var(--color-text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      padding: 0,
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.color = 'var(--color-brand)';
                      e.currentTarget.style.borderColor = 'var(--color-brand)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.color = 'var(--color-text-secondary)';
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                    }}
                  >
                    <Check size={12} strokeWidth={2.5} />
                  </button>
                )}
                <button
                  onClick={handleDeleteClick}
                  title="Delete notification"
                  aria-label="Delete notification"
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-error)';
                    e.currentTarget.style.borderColor = 'var(--color-error)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-text-secondary)';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  <Trash2 size={12} strokeWidth={2} />
                </button>
              </div>
            ) : (
              <span
                style={{
                  fontSize: 11,
                  color: 'var(--color-text-muted)',
                  whiteSpace: 'nowrap',
                }}
              >
                {formatRelativeTime(notification.createdAt)}
              </span>
            )}
          </div>
        </div>

        {/* Short Description */}
        {notification.message && (
          <p
            style={{
              fontSize: 12,
              lineHeight: 1.45,
              color: 'var(--color-text-secondary)',
              margin: '3px 0 0 0',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              wordBreak: 'break-word',
            }}
          >
            {notification.message}
          </p>
        )}
      </div>
    </div>
  );
}
