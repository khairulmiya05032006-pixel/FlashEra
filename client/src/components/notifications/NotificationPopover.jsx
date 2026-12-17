import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Bell, CheckCheck, ChevronRight } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import NotificationItem from './NotificationItem';

export default function NotificationPopover({ anchorRef, onClose }) {
  const navigate = useNavigate();
  const popoverRef = useRef(null);
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  // Outside click & escape handler
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [anchorRef, onClose]);

  const handleViewAll = () => {
    onClose();
    navigate('/notifications');
  };

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-label="Notification Center"
      style={{
        position: 'absolute',
        top: 'calc(100% + 8px)',
        right: 0,
        width: 380,
        maxWidth: 'calc(100vw - 24px)',
        maxHeight: 560,
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 16,
        boxShadow: 'var(--shadow-xl)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
        overflow: 'hidden',
        animation: 'feDropIn 0.15s ease',
      }}
      className="fe-notification-popover"
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 16px',
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <h3
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: 'var(--color-text-primary)',
              margin: 0,
            }}
          >
            Notifications
          </h3>
          {unreadCount > 0 && (
            <span
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--color-brand)',
                background: 'var(--color-brand-soft)',
                padding: '2px 8px',
                borderRadius: 999,
              }}
            >
              {unreadCount} unread
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              title="Mark all as read"
              aria-label="Mark all as read"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                background: 'transparent',
                border: 'none',
                color: 'var(--color-brand)',
                fontSize: 12,
                fontWeight: 500,
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: 6,
                transition: 'background-color 0.15s ease',
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = 'var(--color-brand-soft)')
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = 'transparent')
              }
            >
              <CheckCheck size={14} />
              <span>Mark all read</span>
            </button>
          )}

          {/* Close button - theme-aware hover, NOT destructive red */}
          <button
            onClick={onClose}
            aria-label="Close notifications"
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: 'transparent',
              border: 'none',
              color: 'var(--color-text-secondary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--color-surface-hover)';
              e.currentTarget.style.color = 'var(--color-text-primary)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--color-text-secondary)';
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Notifications List or Empty State */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          maxHeight: 380,
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--color-border) transparent',
        }}
      >
        {notifications.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '48px 24px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                background: 'var(--color-surface-secondary)',
                border: '1px solid var(--color-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-text-muted)',
                marginBottom: 12,
              }}
            >
              <Bell size={22} strokeWidth={1.75} />
            </div>
            <h4
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--color-text-primary)',
                margin: '0 0 4px 0',
              }}
            >
              No notifications
            </h4>
            <p
              style={{
                fontSize: 12,
                color: 'var(--color-text-muted)',
                margin: 0,
              }}
            >
              You're all caught up.
            </p>
          </div>
        ) : (
          <div>
            {notifications.slice(0, 15).map((n) => (
              <NotificationItem
                key={n._id}
                notification={n}
                compact={true}
                onMarkAsRead={markAsRead}
                onDelete={deleteNotification}
                onClosePopover={onClose}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer - View All Notifications */}
      <div
        style={{
          borderTop: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          padding: '8px 12px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={handleViewAll}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: '9px 16px',
            borderRadius: 10,
            background: 'transparent',
            border: 'none',
            color: 'var(--color-brand)',
            fontSize: 13,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background-color 0.15s ease',
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = 'var(--color-brand-soft)')
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = 'transparent')
          }
        >
          <span>View All Notifications</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
