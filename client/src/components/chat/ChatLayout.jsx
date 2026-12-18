import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MoreVertical, ChevronRight, ChevronLeft, Plus, Trash2, PenLine } from 'lucide-react';
import ChatInput from './ChatInput';
import ChatSidebar from './ChatSidebar';
import AttachContextModal from './AttachContextModal';
import MessageBubble, { StreamingBubble } from './MessageBubble';
import { chatApi } from '../../services/chatApi';
import { buildApiUrl } from '../../services/api';
import { useChatStream } from '../../hooks/chat/useChatStream';
import { useAuth } from '../../context/AuthContext';
import FlashEraLogo from '../common/FlashEraLogo';

// --- Three-dot context menu --------------------------------------------------
function ChatMenu({ convId, navigate, onRename }) {
  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
        setConfirmDelete(false);
      }
    };
    const esc = (e) => { if (e.key === 'Escape') { setOpen(false); setConfirmDelete(false); } };
    document.addEventListener('mousedown', handler);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', handler); document.removeEventListener('keydown', esc); };
  }, []);

  const handleDelete = async () => {
    if (!convId) return;
    try {
      await chatApi.deleteConversation(convId);
      setOpen(false);
      navigate('/chat');
    } catch { alert('Unable to delete conversation.'); }
  };

  return (
    <div ref={menuRef} className="relative" style={{ zIndex: 200 }}>
      {/* Button � explicit bg + border so it's always visible */}
      <button
        onClick={() => setOpen(o => !o)}
        aria-label="Chat options"
        style={{
          width: 36, height: 36,
          background: 'var(--color-surface-secondary)',
          border: '1px solid var(--color-border)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'var(--color-text-primary)',
          cursor: 'pointer',
          transition: 'all 0.2s',
          flexShrink: 0,
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = 'var(--color-brand-soft)';
          e.currentTarget.style.borderColor = 'var(--color-brand)';
          e.currentTarget.style.color = 'var(--color-brand)';
          e.currentTarget.style.boxShadow = '0 0 14px var(--color-brand-soft)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = 'var(--color-surface-secondary)';
          e.currentTarget.style.borderColor = 'var(--color-border)';
          e.currentTarget.style.color = 'var(--color-text-primary)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        <MoreVertical size={16} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute', right: 0, top: 44,
            width: 210,
            background: 'var(--color-surface-elevated)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--color-border)',
            borderRadius: 16,
            boxShadow: 'var(--shadow-xl)',
            zIndex: 9999,
            overflow: 'hidden',
            padding: '6px 0',
          }}
        >
          <MenuBtn icon={<Plus size={14} />} label="New Chat" onClick={() => { setOpen(false); navigate('/chat'); }} />
          {convId && (
            <>
              <MenuBtn icon={<PenLine size={14} />} label="Rename" onClick={() => { setOpen(false); onRename(); }} />
              <div style={{ margin: '4px 0', borderTop: '1px solid var(--color-surface-secondary)' }} />
              {!confirmDelete ? (
                <MenuBtn icon={<Trash2 size={14} />} label="Delete Conversation" danger onClick={() => setConfirmDelete(true)} />
              ) : (
                <div style={{ padding: '10px 16px' }}>
                  <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>Delete this conversation?</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => setConfirmDelete(false)} style={{ flex: 1, padding: '6px', fontSize: 12, borderRadius: 8, background: 'var(--color-border)', color: 'var(--color-text-muted)', border: 'none', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={handleDelete} style={{ flex: 1, padding: '6px', fontSize: 12, borderRadius: 8, background: 'rgba(239,68,68,0.2)', color: '#f87171', border: 'none', cursor: 'pointer' }}>Delete</button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function MenuBtn({ icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 16px', fontSize: 13, border: 'none', background: 'transparent',
        color: danger ? '#f87171' : 'var(--color-text-primary)', cursor: 'pointer', textAlign: 'left',
        transition: 'background 0.15s, color 0.15s',
      }}
      onMouseEnter={e => { e.currentTarget.style.background = danger ? 'rgba(239,68,68,0.1)' : 'rgba(255,102,0,0.1)'; if (!danger) e.currentTarget.style.color = 'var(--color-text-primary)'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = danger ? '#f87171' : 'var(--color-text-primary)'; }}
    >
      <span style={{ color: danger ? '#f87171' : 'var(--color-text-muted)', flexShrink: 0 }}>{icon}</span>
      {label}
    </button>
  );
}

// --- History toggle button (always visible regardless of open state) ---------
function HistoryToggleBtn({ historyOpen, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label={historyOpen ? 'Collapse history' : 'Expand history'}
      style={{
        width: 36, height: 36,
        background: 'var(--color-surface-secondary)',
        border: '1px solid var(--color-border)',
        borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--color-text-primary)',
        cursor: 'pointer',
        transition: 'all 0.2s',
        flexShrink: 0,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'var(--color-brand-soft)';
        e.currentTarget.style.borderColor = 'var(--color-brand)';
        e.currentTarget.style.color = 'var(--color-brand)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'var(--color-surface-secondary)';
        e.currentTarget.style.borderColor = 'var(--color-border)';
        e.currentTarget.style.color = 'var(--color-text-primary)';
      }}
    >
      {historyOpen ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
    </button>
  );
}

// --- AI Orb ------------------------------------------------------------------
function AIOrb() {
  return (
    <div style={{ position: 'relative', width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'var(--color-brand)', filter: 'blur(20px)', opacity: 0.18, animation: 'pulse 2s ease-in-out infinite' }} />
      <div style={{ position: 'absolute', inset: 4, borderRadius: '50%', border: '1.5px solid rgba(255,102,0,0.35)', borderTopColor: 'var(--color-brand)', animation: 'spin 4s linear infinite' }} />
      <div style={{ position: 'absolute', inset: 12, borderRadius: '50%', border: '1px solid var(--color-brand)', borderBottomColor: 'var(--color-brand)', animation: 'spin 3s linear infinite reverse' }} />
      <div style={{ width: 16, height: 16, background: 'var(--color-bg)', borderRadius: '50%', border: '1px solid rgba(255,102,0,0.5)', boxShadow: '0 0 10px rgba(255,102,0,0.4)', zIndex: 10 }} />
    </div>
  );
}

// --- Main Layout --------------------------------------------------------------
export default function ChatLayout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { streamMessage, stopStream, isStreaming } = useChatStream();
  const { user } = useAuth();

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [streamData, setStreamData] = useState({ text: '', error: null });
  const [attachments, setAttachments] = useState([]);
  const [attachModalOpen, setAttachModalOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(() => {
    const saved = localStorage.getItem('feHistoryOpen');
    return saved === null ? true : saved === 'true';
  });
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const [userScrolled, setUserScrolled] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const sidebarRefresh = useRef(null);

  useEffect(() => {
    if (id) loadConversation(id);
    else { setConversation(null); setMessages([]); }
  }, [id]);

  useEffect(() => {
    if (!userScrolled) scrollToBottom();
  }, [messages, streamData.text]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleScroll = () => {
    const el = messagesContainerRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    setUserScrolled(!atBottom);
    setShowScrollBtn(!atBottom && messages.length > 0);
  };

  const loadConversation = async (convId) => {
    setLoading(true);
    try {
      const res = await chatApi.getConversation(convId);
      setConversation(res.data.conversation);
      setMessages(res.data.messages || []);
      setUserScrolled(false);
    } catch (err) {
      console.error(err);
      navigate('/chat');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (text, opts = {}) => {
    const currentAttachments = [...attachments];
    setAttachments([]);
    let currentId = id;

    if (!currentId) {
      const res = await chatApi.createConversation({ title: text.slice(0, 50) || 'New chat' });
      currentId = res.data.conversation._id;
      navigate(`/chat/${currentId}`, { replace: true });
    }

    const tempUserMsg = { _id: Date.now(), role: 'user', content: text, attachments: currentAttachments };
    setMessages(prev => [...prev, tempUserMsg]);
    setStreamData({ text: '', error: null });
    setUserScrolled(false);

    const body = {
      content: text,
      attachments: currentAttachments,
      ...(opts.reasoning && { reasoning: true }),
      ...(opts.deepResearch && { deepResearch: true }),
    };

    await streamMessage({
      url: buildApiUrl(`/chat/conversations/${currentId}/messages`),
      body,
      onChunk: (chunk) => setStreamData(prev => ({ ...prev, text: prev.text + chunk })),
      onDone: () => loadConversation(currentId),
      onError: (err) => setStreamData(prev => ({ ...prev, error: err.message })),
    });
  };

  const handleRename = async () => {
    if (!id || !renameValue.trim()) return;
    try {
      await chatApi.updateConversation(id, { title: renameValue.trim() });
      setConversation(prev => ({ ...prev, title: renameValue.trim() }));
      if (sidebarRefresh.current) sidebarRefresh.current();
    } catch { alert('Unable to rename.'); }
    setRenamingId(null);
    setRenameValue('');
  };

  const toggleHistory = () => {
    setHistoryOpen(o => {
      localStorage.setItem('feHistoryOpen', String(!o));
      return !o;
    });
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const isStarted = !!id || messages.length > 0;
  const HISTORY_WIDTH = 300;

  return (
    /*
     * Root: full height minus navbar (h-16 = 64px).
     * overflow: hidden so the browser never scrolls.
     */
    <div
      style={{
        display: 'flex',
        gap: 12,
        width: '100%',
        height: '100%',
        maxHeight: '100%',
        minHeight: 0,
        overflow: 'hidden',
        position: 'relative',
        color: 'var(--fe-text, var(--color-text-primary))',
      }}
    >
      {/* -- Ambient background glows (decorative, pointer-events-none) -- */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{
          position: 'absolute', top: '-5%', left: '8%',
          width: 480, height: 480, borderRadius: '50%',
          background: 'radial-gradient(circle at center, var(--color-brand-soft) 0%, transparent 65%)',
        }} />
        <div style={{
          position: 'absolute', bottom: '8%', right: '28%',
          width: 280, height: 280, borderRadius: '50%',
          background: 'radial-gradient(circle at center, var(--color-brand-soft) 0%, transparent 60%)',
        }} />
      </div>

      {/* ---------------------- MAIN CHAT PANEL ---------------------- */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          maxHeight: '100%',
          minHeight: 0,
          borderRadius: 24,
          overflow: 'hidden',
          background: 'var(--color-surface)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-card)',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {/* ── Thunder Background & Ambient Animations ── */}
        <div className="fe-ai-thunder-container">
          <div className="fe-ai-ambient-orange" />
          <div className="fe-ai-ambient-blue" />
          <div className="fe-ai-thunder-bg" />
        </div>

        {/* -- Header bar -- */}
        <div
          style={{
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 20px',
            borderBottom: '1px solid var(--color-border)',
            position: 'relative',
            zIndex: 10,
            background: 'var(--color-surface)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
        >
          {/* Brand pill with FlashEra Logo */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'var(--color-surface-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: 999, padding: '4px 14px 4px 6px',
            boxShadow: 'var(--shadow-sm)',
          }}>
            <FlashEraLogo size={24} />
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', letterSpacing: '0.01em' }}>FlashEra AI</span>
          </div>

          {/* Right controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {renamingId === id && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  autoFocus
                  value={renameValue}
                  onChange={e => setRenameValue(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleRename(); if (e.key === 'Escape') setRenamingId(null); }}
                  style={{
                    background: 'var(--color-surface-elevated)',
                    border: '1px solid rgba(255,102,0,0.4)',
                    borderRadius: 8, padding: '6px 12px',
                    fontSize: 13, color: 'var(--color-text-primary)', outline: 'none', width: 180,
                  }}
                  placeholder="New name..."
                />
                <button onClick={handleRename} style={{ padding: '6px 12px', borderRadius: 8, background: 'var(--color-brand)', color: '#FFFFFF', fontSize: 12, fontWeight: 700, border: 'none', cursor: 'pointer' }}>Save</button>
                <button onClick={() => setRenamingId(null)} style={{ padding: '6px 10px', borderRadius: 8, background: 'transparent', color: 'var(--color-text-muted)', fontSize: 12, border: 'none', cursor: 'pointer' }}>Cancel</button>
              </div>
            )}
            <ChatMenu
              convId={id}
              navigate={navigate}
              onRename={() => { setRenamingId(id); setRenameValue(conversation?.title || ''); }}
            />
            <HistoryToggleBtn historyOpen={historyOpen} onClick={toggleHistory} />
          </div>
        </div>

        {/* -- Messages scrollable region -- */}
        <div
          ref={messagesContainerRef}
          onScroll={handleScroll}
          className="fe-chat-messages"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overflowX: 'hidden',
            position: 'relative',
            zIndex: 5,
          }}
        >
          {/* Welcome state */}
          {!isStarted && !loading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '40px 24px', maxWidth: 680, margin: '0 auto', position: 'relative', zIndex: 5 }}>
              <div style={{ position: 'relative', width: 88, height: 88, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                <div style={{
                  position: 'absolute', inset: -14, borderRadius: 28,
                  background: 'radial-gradient(circle, rgba(232, 80, 2, 0.35) 0%, transparent 70%)',
                  filter: 'blur(12px)',
                  animation: 'feGlowPulse 3s ease-in-out infinite alternate',
                }} />
                <div style={{
                  position: 'absolute', inset: -6, borderRadius: 24,
                  border: '1.5px solid rgba(232, 80, 2, 0.4)',
                  animation: 'feAuraRotate 12s linear infinite',
                }} />
                <FlashEraLogo size={80} style={{ boxShadow: '0 10px 25px rgba(0,0,0,0.35)', zIndex: 2 }} />
              </div>
              <h1 style={{ marginTop: 10, fontSize: 28, fontWeight: 700, color: 'var(--color-text-primary)', textAlign: 'center', letterSpacing: '-0.02em', marginBottom: 8 }}>
                How can I help you today?
              </h1>
              <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', textAlign: 'center', margin: '0 0 32px 0', maxWidth: 440 }}>
                Ask about your tasks, notes, documents, meetings, or plans.
              </p>

              {/* Quick Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, width: '100%' }}>
                {[
                  { title: 'Plan my day', desc: 'Organize schedule and priorities' },
                  { title: 'Summarize my notes', desc: 'Extract key takeaways from notes' },
                  { title: 'Create a task list', desc: 'Break down goals into action items' },
                  { title: 'Analyze this document', desc: 'Review and summarize documents' },
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(action.title, [], {})}
                    style={{
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 14,
                      padding: '14px 16px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 150ms ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      boxShadow: 'var(--shadow-sm)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'var(--color-brand)';
                      e.currentTarget.style.background = 'var(--color-surface-hover)';
                      e.currentTarget.style.transform = 'translateY(-1px)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-card)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                      e.currentTarget.style.background = 'var(--color-surface)';
                      e.currentTarget.style.transform = 'none';
                      e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                    }}
                  >
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>{action.title}</span>
                    <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{action.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {isStarted && (
            <div style={{ width: '100%', maxWidth: 820, margin: '0 auto', padding: '24px 20px 12px' }}>
              {loading && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {[0, 150, 300].map((d, i) => (
                      <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: 'rgba(255,102,0,0.6)', animation: `bounce 0.9s ${d}ms ease-in-out infinite` }} />
                    ))}
                  </div>
                </div>
              )}
              {messages.map((msg, idx) => (
                <MessageBubble
                  key={msg._id}
                  message={msg}
                  isLastAssistant={msg.role === 'assistant' && idx === messages.length - 1}
                  onRegenerate={() => {}}
                />
              ))}
              {isStreaming && <StreamingBubble text={streamData.text} isError={streamData.error} />}
              {streamData.error && !isStreaming && <StreamingBubble text={streamData.text} isError={streamData.error} />}
              <div ref={messagesEndRef} style={{ height: 8 }} />
            </div>
          )}
        </div>

        {/* -- Scroll-to-bottom button -- */}
        {showScrollBtn && (
          <button
            onClick={() => { setUserScrolled(false); scrollToBottom(); }}
            style={{
              position: 'absolute', bottom: 110, right: 20, zIndex: 50,
              width: 32, height: 32, borderRadius: '50%',
              background: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border)',
              color: 'var(--color-brand)', fontSize: 16, fontWeight: 700,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px transparent',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            ?
          </button>
        )}

        {/* -- Composer � pinned to bottom, centered with max-width -- */}
        <div
          style={{
            flexShrink: 0,
            padding: '12px 16px 16px',
            borderTop: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            zIndex: 10,
            background: 'transparent',
          }}
        >
          {/* ChatGPT-style: max-width centered composer */}
          <div style={{ width: '100%', maxWidth: 860 }}>
            <ChatInput
              onSend={handleSend}
              onStop={stopStream}
              isStreaming={isStreaming}
              attachments={attachments}
              onRemoveAttachment={(idx) => setAttachments(prev => prev.filter((_, i) => i !== idx))}
              onOpenAttachMenu={() => setAttachModalOpen(true)}
              isStarted={isStarted}
            />
          </div>
        </div>
      </div>

      {/* ---------------------- HISTORY PANEL ---------------------- */}
      <div
        style={{
          flexShrink: 0,
          width: historyOpen ? HISTORY_WIDTH : 0,
          minWidth: historyOpen ? HISTORY_WIDTH : 0,
          height: '100%',
          maxHeight: '100%',
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          borderRadius: historyOpen ? 24 : 0,
          overflow: 'hidden',
          background: historyOpen ? 'var(--color-surface)' : 'transparent',
          backdropFilter: historyOpen ? 'blur(20px)' : 'none',
          WebkitBackdropFilter: historyOpen ? 'blur(20px)' : 'none',
          border: historyOpen ? '1px solid var(--color-border)' : '1px solid transparent',
          boxShadow: historyOpen ? 'var(--shadow-card)' : 'none',
          opacity: historyOpen ? 1 : 0,
          pointerEvents: historyOpen ? 'auto' : 'none',
          transition: 'width 0.3s ease, min-width 0.3s ease, opacity 0.25s ease, border-radius 0.3s ease',
          zIndex: 10,
        }}
      >
        {historyOpen && <ChatSidebar onRefreshRef={sidebarRefresh} />}
      </div>

      {/* Attach modal */}
      {attachModalOpen && (
        <AttachContextModal
          open={attachModalOpen}
          onClose={() => setAttachModalOpen(false)}
          onAttach={(docs) => {
            setAttachments(prev => [...prev, ...(Array.isArray(docs) ? docs : [docs])]);
            setAttachModalOpen(false);
          }}
        />
      )}

      {/* CSS keyframes for AI orb animations */}
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100% { opacity: 0.18; } 50% { opacity: 0.35; } }
        @keyframes bounce { 0%,80%,100% { transform: scale(0); } 40% { transform: scale(1); } }
      `}</style>
    </div>
  );
}





