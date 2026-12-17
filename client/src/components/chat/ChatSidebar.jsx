import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MessageCircle, Plus, Search, X } from 'lucide-react';
import { chatApi } from '../../services/chatApi';

// Group conversations by Today / Yesterday / Older
function groupConversations(conversations) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const groups = { Today: [], Yesterday: [], Older: [] };

  for (const conv of conversations) {
    const d = new Date(conv.updatedAt || conv.createdAt);
    d.setHours(0, 0, 0, 0);
    if (d.getTime() === today.getTime()) groups.Today.push(conv);
    else if (d.getTime() === yesterday.getTime()) groups.Yesterday.push(conv);
    else groups.Older.push(conv);
  }

  return groups;
}

export default function ChatSidebar({ onRefreshRef }) {
  const [conversations, setConversations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const navigate = useNavigate();
  const { id } = useParams();
  const searchTimeout = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const res = await chatApi.getConversations();
      setConversations(res.data.conversations || []);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [id, loadConversations]);

  useEffect(() => {
    if (onRefreshRef) onRefreshRef.current = loadConversations;
  }, [loadConversations, onRefreshRef]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    clearTimeout(searchTimeout.current);
    setSearching(true);
    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await chatApi.searchConversations(searchQuery.trim());
        setSearchResults(res.data.conversations || []);
      } catch {
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 350);
    return () => clearTimeout(searchTimeout.current);
  }, [searchQuery]);

  const ConvButton = ({ conv }) => {
    const isActive = id === conv._id;
    return (
      <button
        key={conv._id}
        onClick={() => navigate(`/chat/${conv._id}`)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          padding: '10px 12px',
          borderRadius: 12,
          textAlign: 'left',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          background: isActive ? 'var(--color-surface-selected)' : 'var(--color-surface-secondary)',
          border: isActive ? '1px solid var(--color-brand)' : '1px solid var(--color-border)',
          color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
          boxShadow: isActive ? '0 0 0 1px var(--color-brand)' : 'none',
        }}
        onMouseEnter={e => {
          if (!isActive) {
            e.currentTarget.style.background = 'var(--color-surface-hover)';
            e.currentTarget.style.borderColor = 'var(--color-border-strong)';
            e.currentTarget.style.color = 'var(--color-text-primary)';
          }
        }}
        onMouseLeave={e => {
          if (!isActive) {
            e.currentTarget.style.background = 'var(--color-surface-secondary)';
            e.currentTarget.style.borderColor = 'var(--color-border)';
            e.currentTarget.style.color = 'var(--color-text-secondary)';
          }
        }}
        className="group"
      >
        <MessageCircle
          size={14}
          style={{
            flexShrink: 0,
            marginTop: 2,
            color: isActive ? 'var(--color-brand)' : 'var(--color-text-muted)',
            transition: 'color 0.15s ease',
          }}
          className="group-hover:!text-[var(--color-text-primary)]"
        />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: isActive ? 600 : 500,
              color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              transition: 'color 0.15s ease',
            }}
            className="group-hover:!text-[var(--color-text-primary)]"
          >
            {conv.title || 'New Conversation'}
          </div>
          {conv.updatedAt && (
            <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
              {new Date(conv.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </div>
          )}
        </div>
      </button>
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        background: 'var(--color-surface)',
        color: 'var(--color-text-primary)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 20px 12px', flexShrink: 0 }}>
        <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)', margin: 0 }}>History Chat</h2>
        <button
          onClick={() => navigate('/chat')}
          aria-label="New chat"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 12,
            background: 'var(--color-surface-secondary)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-secondary)',
            fontSize: 12,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'var(--color-surface-hover)';
            e.currentTarget.style.borderColor = 'var(--color-border-strong)';
            e.currentTarget.style.color = 'var(--color-text-primary)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'var(--color-surface-secondary)';
            e.currentTarget.style.borderColor = 'var(--color-border)';
            e.currentTarget.style.color = 'var(--color-text-secondary)';
          }}
        >
          <Plus size={13} /> New
        </button>
      </div>

      <div className="px-4 pb-3 shrink-0">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 9,
            padding: '7px 12px',
            borderRadius: 10,
            background: 'var(--color-surface-secondary)',
            border: `1px solid ${searchQuery ? 'var(--color-brand)' : 'var(--color-border)'}`,
            transition: 'all 0.15s ease',
          }}
          className="hover:border-[var(--color-border-strong)] focus-within:!border-[var(--color-brand)] focus-within:!bg-[var(--color-surface)] focus-within:ring-2 focus-within:ring-[var(--color-focus-ring)]"
        >
          <Search size={14} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              boxShadow: 'none',
              fontSize: 13,
              color: 'var(--color-text-primary)',
              padding: 0,
              margin: 0,
              minWidth: 0,
            }}
            className="placeholder:text-[var(--color-text-muted)]"
            aria-label="Search conversations"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-text-muted)',
                padding: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              className="hover:text-[var(--color-text-primary)]"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto px-3 pb-4 min-h-0"
        style={{ scrollbarWidth: 'thin', scrollbarColor: 'var(--color-border) transparent' }}
      >
        {searchResults !== null && (
          <div className="flex flex-col gap-1.5">
            {searching && (
              <div className="text-center text-[var(--color-text-muted)] text-[12px] py-4">Searching...</div>
            )}
            {!searching && searchResults.length === 0 && (
              <div className="text-center text-[var(--color-text-muted)] text-[12px] py-4">No results found.</div>
            )}
            {!searching && searchResults.map(conv => <ConvButton key={conv._id} conv={conv} />)}
          </div>
        )}

        {searchResults === null && (() => {
          const groups = groupConversations(conversations);
          const order = ['Today', 'Yesterday', 'Older'];
          const hasAny = order.some(g => groups[g].length > 0);

          if (!hasAny) {
            return (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <MessageCircle size={28} className="text-[var(--color-text-muted)] mb-3 opacity-40" />
                <p className="text-[13px] text-[var(--color-text-secondary)] font-medium">No conversations yet</p>
                <p className="text-[11px] text-[var(--color-text-muted)] mt-1">Start a new chat to begin</p>
              </div>
            );
          }

          return (
            <div className="flex flex-col gap-4">
              {order.map(group => {
                if (!groups[group] || groups[group].length === 0) return null;
                return (
                  <div key={group}>
                    <p className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase tracking-widest px-3 mb-1.5">{group}</p>
                    <div className="flex flex-col gap-1.5">
                      {groups[group].map(conv => <ConvButton key={conv._id} conv={conv} />)}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}

