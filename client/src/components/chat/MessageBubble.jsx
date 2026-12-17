import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Copy, ThumbsUp, ThumbsDown, Download, RefreshCw } from 'lucide-react';
import MessageMarkdown from './MessageMarkdown';
import FlashEraLogo from '../common/FlashEraLogo';

function ActionBtn({ title, icon, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      title={title}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: 6, borderRadius: '50%',
        background: hovered ? 'var(--color-brand-soft)' : 'var(--color-surface-secondary)',
        border: hovered ? '1px solid var(--color-brand)' : '1px solid var(--color-border)',
        color: hovered ? 'var(--color-brand)' : 'var(--color-text-secondary)',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.15s ease',
      }}
    >
      {icon}
    </button>
  );
}

export default function MessageBubble({ message, onRegenerate, isLastAssistant }) {
  const { user } = useAuth();
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isUser ? 'row-reverse' : 'row',
        gap: 12,
        marginBottom: 20,
        width: '100%',
      }}
      className="group"
    >
      {/* Assistant Avatar: FlashEra Brand Logo */}
      {!isUser && (
        <div style={{ flexShrink: 0, marginTop: 2 }}>
          <FlashEraLogo size={30} />
        </div>
      )}

      <div style={{
        display: 'flex', flexDirection: 'column',
        gap: 6,
        alignItems: isUser ? 'flex-end' : 'flex-start',
        maxWidth: '80%',
      }}>
        {/* Bubble */}
        <div
          style={{
            padding: '12px 18px',
            borderRadius: isUser ? '20px 4px 20px 20px' : '4px 20px 20px 20px',
            fontSize: 14, lineHeight: 1.65,
            color: 'var(--color-text-primary)',
            background: isUser
              ? 'var(--color-brand-soft)'
              : 'var(--color-surface-secondary)',
            border: isUser
              ? '1px solid rgba(232,80,2,0.18)'
              : '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-sm)',
            wordBreak: 'break-word',
          }}
        >
          {/* Attachments */}
          {message.attachments?.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
              {message.attachments.map((att, i) => (
                <div key={i} style={{
                  fontSize: 11, background: 'var(--color-surface)',
                  padding: '3px 8px', borderRadius: 6,
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}>
                  <span style={{ opacity: 0.7 }}>{att.type}: </span>{att.title}
                </div>
              ))}
            </div>
          )}

          {isUser ? (
            <span style={{ whiteSpace: 'pre-wrap' }}>{message.content}</span>
          ) : (
            <MessageMarkdown content={message.content} />
          )}

          {message.interrupted && (
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--color-error)', borderTop: '1px solid var(--color-border)', paddingTop: 8 }}>
              Response interrupted.
            </div>
          )}
        </div>

        {/* AI action buttons - visible on hover */}
        {!isUser && (
          <div
            className="opacity-0 group-hover:opacity-100 transition-opacity duration-200"
            style={{ display: 'flex', gap: 4 }}
          >
            <ActionBtn title={copied ? 'Copied!' : 'Copy'} icon={<Copy size={13} />} onClick={handleCopy} />
            <ActionBtn title="Helpful" icon={<ThumbsUp size={13} />} onClick={() => {}} />
            <ActionBtn title="Not helpful" icon={<ThumbsDown size={13} />} onClick={() => {}} />
            <ActionBtn title="Download" icon={<Download size={13} />} onClick={() => {}} />
            {isLastAssistant && onRegenerate && (
              <ActionBtn title="Regenerate" icon={<RefreshCw size={13} />} onClick={onRegenerate} />
            )}
          </div>
        )}
      </div>

      {/* User avatar */}
      {isUser && (
        <div style={{
          width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
          background: 'var(--color-surface-secondary)',
          border: '1px solid var(--color-border)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginTop: 2,
          overflow: 'hidden'
        }}>
          {user?.avatar ? (
            <img src={user.avatar} alt="You" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: 10, color: 'var(--color-text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>You</span>
          )}
        </div>
      )}
    </div>
  );
}

export function StreamingBubble({ text, isError }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'row', gap: 12, marginBottom: 20, width: '100%' }}>
      <div style={{
        width: 30, height: 30, borderRadius: '50%', flexShrink: 0,
        background: 'var(--color-bg)', border: '1.5px solid var(--color-brand)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: '0 0 10px var(--color-brand-soft)', marginTop: 2,
      }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-brand)', animation: 'pulse 1s infinite' }} />
      </div>

      <div style={{
        padding: '12px 18px', borderRadius: '4px 20px 20px 20px',
        background: 'var(--color-surface-secondary)',
        border: isError ? '1px solid var(--color-error)' : '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-sm)',
        fontSize: 14, lineHeight: 1.65, color: 'var(--color-text-primary)',
        maxWidth: '80%', wordBreak: 'break-word',
      }}>
        {text ? <MessageMarkdown content={text} /> : (
          !isError && (
            <div style={{ display: 'flex', gap: 5, padding: '4px 0' }}>
              {[0, 200, 400].map((d, i) => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: 'var(--color-brand)',
                  opacity: 0.7,
                  animation: `bounce 0.9s ${d}ms ease-in-out infinite`,
                }} />
              ))}
            </div>
          )
        )}
        {isError && <div style={{ color: 'var(--color-error)', fontSize: 13 }}>{isError}</div>}
      </div>
    </div>
  );
}
