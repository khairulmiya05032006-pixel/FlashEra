import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Plus, Zap, BarChart2, Brain, Globe2, Flame, Mic, MicOff,
  SendHorizontal, Square, ChevronDown, ChevronUp, X
} from 'lucide-react';

/*
 * FlashEra Chat Composer � single-row, transparent background
 *
 * Layout:
 *   [ textarea (flex:1) ] [+] [Normal?] [?Reasoning] [??DeepResearch] [??] [?]
 *
 * The outer wrapper is transparent so it blends into the chat panel.
 * A thin border + subtle glow only appears on focus.
 */

// --- Mode definitions ---------------------------------------------------------
// reasoning / deepResearch flags map directly to the existing backend params.
// temperature maps to the existing conversation.temperature field.
const MODES = [
  { id: 'normal',       icon: <Zap    size={13} />, label: 'Normal',       temperature: 0.7,  reasoning: false, deepResearch: false },
  { id: 'medium',       icon: <BarChart2 size={13} />, label: 'Medium',    temperature: 0.85, reasoning: false, deepResearch: false },
  { id: 'high',         icon: <Flame  size={13} />, label: 'High',          temperature: 1.0,  reasoning: false, deepResearch: false },
  { id: 'reasoning',    icon: <Brain  size={13} />, label: 'Reasoning',     temperature: 0.7,  reasoning: true,  deepResearch: false },
  { id: 'deepresearch', icon: <Globe2 size={13} />, label: 'Deep Research', temperature: 0.7,  reasoning: false, deepResearch: true  },
];

// --- Mode Dropdown (opens ABOVE the composer) ---------------------------------
function ModeDropdown({ current, onChange, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const outside = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    const esc     = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown',   esc);
    return () => {
      document.removeEventListener('mousedown', outside);
      document.removeEventListener('keydown',   esc);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      role="listbox"
      aria-label="AI Mode"
      style={{
        position:   'absolute',
        bottom:     'calc(100% + 6px)',
        left:        0,
        width:       200,
        zIndex:      9999,
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 14,
        boxShadow:   'var(--shadow-lg)',
        padding:     '6px 0',
        animation:   'feDropIn 0.15s ease',
        overflow:    'hidden',
      }}
    >
      {MODES.map((m) => {
        const isActive = m.id === current;
        return (
          <button
            key={m.id}
            role="option"
            aria-selected={isActive}
            onClick={() => { onChange(m.id); onClose(); }}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 14px', fontSize: 13, border: 'none', cursor: 'pointer',
              background: isActive ? 'var(--color-brand-soft)' : 'transparent',
              color:      isActive ? 'var(--color-brand-hover)' : 'var(--color-text-primary)',
              textAlign: 'left',
              transition: 'background 0.13s, color 0.13s',
            }}
            onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'var(--color-brand-soft)'; e.currentTarget.style.color = 'var(--color-text-primary)'; } }}
            onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-text-primary)'; } }}
          >
            <span style={{ color: isActive ? 'var(--color-brand)' : 'var(--color-text-secondary)', flexShrink: 0, display: 'flex' }}>{m.icon}</span>
            <span style={{ flex: 1 }}>{m.label}</span>
            {isActive && (
              <span style={{
                fontSize: 9, fontWeight: 700, letterSpacing: '0.05em',
                background: 'var(--color-brand-soft)', color: 'var(--color-brand)',
                borderRadius: 4, padding: '1px 5px',
              }}>ON</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// --- Shared pill toggle button ------------------------------------------------
function PillBtn({ label, icon, active, onClick, ariaLabel }) {
  return (
    <button
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={active}
      style={{
        display:    'inline-flex',
        alignItems: 'center',
        gap:         5,
        padding:    '4px 10px',
        borderRadius: 999,
        border: active ? '1px solid rgba(255,102,0,0.55)' : '1px solid var(--color-border)',
        background: active ? 'var(--color-brand-soft)' : 'var(--color-surface-hover)',
        color:      active ? 'var(--color-brand-hover)' : 'var(--color-text-muted)',
        fontSize:    12,
        fontWeight:  500,
        cursor:     'pointer',
        whiteSpace: 'nowrap',
        flexShrink:  0,
        boxShadow:  active ? '0 0 8px var(--color-brand-soft)' : 'none',
        transition: 'all 0.17s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = 'rgba(255,102,0,0.45)';
        e.currentTarget.style.color       = 'var(--color-brand-hover)';
        e.currentTarget.style.background  = active ? 'var(--color-brand-soft)' : 'var(--color-brand-soft)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = active ? 'rgba(255,102,0,0.55)' : 'var(--color-border)';
        e.currentTarget.style.color       = active ? 'var(--color-brand-hover)' : 'var(--color-text-muted)';
        e.currentTarget.style.background  = active ? 'var(--color-brand-soft)' : 'var(--color-surface-hover)';
      }}
    >
      <span style={{ color: active ? 'var(--color-brand)' : 'var(--color-text-secondary)', display: 'flex' }}>{icon}</span>
      {label}
      {active && (
        <span style={{
          width: 5, height: 5, borderRadius: '50%',
          background: 'var(--color-brand)', display: 'inline-block',
          boxShadow: '0 0 4px rgba(255,102,0,0.7)',
        }} />
      )}
    </button>
  );
}

// --- Circle icon button -------------------------------------------------------
function CircleBtn({ onClick, ariaLabel, children, variant = 'idle', disabled: dis, style: extra }) {
  const styles = {
    idle:         { bg: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-muted)' },
    'voice-on':   { bg: 'var(--color-brand-soft)',   border: '1px solid rgba(255,102,0,0.50)',   color: 'var(--color-brand)', shadow: '0 0 10px var(--color-brand-soft)' },
    'send-on':    { bg: 'var(--color-brand)',                 border: '1px solid var(--color-brand)',                color: '#FFFFFF',   shadow: '0 2px 8px rgba(232,80,2,0.35)' },
    'send-off':   { bg: 'var(--color-surface-elevated)',                 border: '1px solid var(--color-border)', color: 'var(--color-border)' },
    stop:         { bg: 'rgba(239,68,68,0.14)',    border: '1px solid rgba(239,68,68,0.35)',   color: '#f87171' },
  };
  const s = styles[variant] || styles.idle;
  return (
    <button
      onClick={dis ? undefined : onClick}
      aria-label={ariaLabel}
      disabled={!!dis}
      style={{
        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: s.bg, border: s.border, color: s.color,
        boxShadow: s.shadow || 'none',
        cursor:  dis ? 'not-allowed' : 'pointer',
        opacity: dis ? 0.4 : 1,
        transition: 'all 0.17s ease',
        ...extra,
      }}
      onMouseEnter={e => {
        if (dis) return;
        if (variant === 'send-on') {
          e.currentTarget.style.background  = 'var(--color-brand-hover)';
          e.currentTarget.style.transform   = 'translateY(-1px)';
          e.currentTarget.style.boxShadow   = '0 0 20px rgba(255,102,0,0.50)';
        } else if (variant !== 'voice-on' && variant !== 'stop') {
          e.currentTarget.style.borderColor = 'rgba(255,102,0,0.4)';
          e.currentTarget.style.color       = 'var(--color-brand)';
          e.currentTarget.style.background  = 'var(--color-brand-soft)';
        }
      }}
      onMouseLeave={e => {
        if (dis) return;
        if (variant === 'send-on') {
          e.currentTarget.style.background = 'var(--color-brand)';
          e.currentTarget.style.transform  = 'translateY(0)';
          e.currentTarget.style.boxShadow  = '0 0 16px rgba(255,102,0,0.38)';
        } else if (variant !== 'voice-on' && variant !== 'stop') {
          e.currentTarget.style.borderColor = 'var(--color-border)';
          e.currentTarget.style.color       = 'var(--color-text-muted)';
          e.currentTarget.style.background  = 'var(--color-surface-secondary)';
        }
      }}
      onMouseDown={e => { if (!dis && variant === 'send-on') e.currentTarget.style.transform = 'scale(0.92)'; }}
      onMouseUp={e   => { if (!dis && variant === 'send-on') e.currentTarget.style.transform = 'translateY(-1px)'; }}
    >
      {children}
    </button>
  );
}

// --- Main Composer -------------------------------------------------------------
export default function ChatInput({
  onSend,
  onStop,
  isStreaming,
  attachments = [],
  onRemoveAttachment,
  onOpenAttachMenu,
  isStarted,
}) {
  const [text,        setText       ] = useState('');
  const [focused,     setFocused    ] = useState(false);
  const [modeId,      setModeId     ] = useState('normal');
  const [modeOpen,    setModeOpen   ] = useState(false);
  const [reasoning,   setReasoning  ] = useState(false);
  const [deepResearch,setDeepResearch] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError,  setVoiceError ] = useState('');

  const textareaRef    = useRef(null);
  const recognitionRef = useRef(null);

  // Derive flags from selected mode (mode overrides toggles)
  const activeMode = MODES.find(m => m.id === modeId) || MODES[0];
  const effectiveReasoning    = activeMode.reasoning    || reasoning;
  const effectiveDeepResearch = activeMode.deepResearch || deepResearch;

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, [text]);

  // Send
  const handleSend = () => {
    if (!text.trim() || isStreaming) return;
    onSend(text, { reasoning: effectiveReasoning, deepResearch: effectiveDeepResearch });
    setText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  // Voice (Web Speech API)
  const startVoice = useCallback(() => {
    setVoiceError('');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceError('Voice input not supported in this browser.'); return; }
    if (isListening && recognitionRef.current) { recognitionRef.current.stop(); return; }
    try {
      const rec = new SR();
      rec.continuous     = false;
      rec.interimResults = true;
      rec.lang           = 'en-US';
      recognitionRef.current = rec;
      rec.onstart  = () => setIsListening(true);
      rec.onend    = () => setIsListening(false);
      rec.onerror  = (ev) => {
        setIsListening(false);
        if      (ev.error === 'not-allowed') setVoiceError('Microphone permission denied.');
        else if (ev.error === 'no-speech'  ) setVoiceError('No speech detected. Try again.');
        else                                 setVoiceError('Voice input unavailable.');
      };
      rec.onresult = (ev) => {
        let t = '';
        for (let i = 0; i < ev.results.length; i++) t += ev.results[i][0].transcript;
        setText(t);
      };
      rec.start();
    } catch { setVoiceError('Voice input could not be started.'); }
  }, [isListening]);

  useEffect(() => {
    if (!voiceError) return;
    const id = setTimeout(() => setVoiceError(''), 4000);
    return () => clearTimeout(id);
  }, [voiceError]);

  useEffect(() => () => recognitionRef.current?.stop(), []);

  const canSend = text.trim().length > 0 && !isStreaming;

  // When a mode with built-in reasoning/research is selected, sync toggles
  const handleModeChange = (id) => {
    const m = MODES.find(x => x.id === id);
    if (!m) return;
    setModeId(id);
    // If the mode carries its own flag, reflect it in the toggles
    if (m.reasoning)    { setReasoning(true);     setDeepResearch(false); }
    else if (m.deepResearch) { setDeepResearch(true); setReasoning(false); }
    else { setReasoning(false); setDeepResearch(false); }
  };

  return (
    <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

      {/* Keyframes injected once */}
      <style>{`
        @keyframes feDropIn      { from{opacity:0;transform:translateY(5px)} to{opacity:1;transform:translateY(0)} }
        @keyframes feListenPulse { 0%,100%{opacity:.85;transform:scale(1)} 50%{opacity:1;transform:scale(1.1)} }
        .fe-row-composer::-webkit-scrollbar { display:none; }
      `}</style>

      {/* Voice error toast */}
      {voiceError && (
        <div style={{
          position: 'absolute', bottom: 'calc(100% + 8px)',
          left: '50%', transform: 'translateX(-50%)',
          background: 'var(--color-surface-elevated)', border: '1px solid rgba(239,68,68,0.35)',
          borderRadius: 9, padding: '6px 13px',
          fontSize: 12, color: '#f87171',
          boxShadow: '0 6px 20px transparent',
          zIndex: 9000, whiteSpace: 'nowrap', pointerEvents: 'none',
        }}>
          {voiceError}
        </div>
      )}

      {/* Attachment chips (shown above the row when present) */}
      {attachments.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, width: '100%', maxWidth: 900, marginBottom: 6 }}>
          {attachments.map((att, idx) => (
            <div key={idx} style={{
              display: 'inline-flex', alignItems: 'center', gap: 5,
              background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)',
              borderRadius: 999, padding: '3px 8px 3px 10px', fontSize: 11, color: 'var(--color-text-primary)',
            }}>
              <span style={{ color: 'var(--color-text-secondary)', fontSize: 10 }}>{att.type}</span>
              <span style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>{att.title}</span>
              <button onClick={() => onRemoveAttachment(idx)} aria-label="Remove attachment"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)', padding: 2, display: 'flex', alignItems: 'center' }}>
                <X size={11} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/*
       * -- SINGLE-ROW COMPOSER --
       *
       * Transparent background that blends into the chat panel.
       * A thin border + very faint glow appears only on focus.
       *
       * Structure: [ textarea  flex:1 ] [ controls  flex:0 ]
       */}
      <div
        style={{
          position:   'relative',
          width:      '100%',
          maxWidth:    900,
          display:    'flex',
          alignItems: 'flex-end',     // controls sit at the bottom when textarea grows
          gap:         8,
          padding:    '8px 10px',
          borderRadius: 16,
          // Transparent by default � blends into chat panel
          background: 'var(--color-surface)',
          border: focused
            ? '1px solid var(--color-brand)'
            : '1px solid var(--color-border)',
          boxShadow: focused
            ? '0 0 0 3px var(--color-focus-ring), var(--shadow-sm)'
            : 'var(--shadow-sm)',
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
        }}
      >
        {/* -- Textarea (flex:1) -- */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={isStreaming ? 'FlashEra is thinking...' : 'Ask anything...'}
          aria-label="Message input"
          rows={1}
          style={{
            flex:       1,
            minWidth:   0,
            background: 'transparent',
            border:     'none',
            outline:    'none',
            resize:     'none',
            fontSize:   14,
            lineHeight: 1.6,
            color:      'var(--color-text-primary)',
            padding:    '4px 0',
            minHeight:  28,
            maxHeight:  160,
            overflowY:  'auto',
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--color-surface-secondary) transparent',
            fontFamily: 'inherit',
            alignSelf:  'center',
          }}
        />

        {/* -- Controls row (flex:0 shrink:0) -- */}
        <div
          className="fe-row-composer"
          style={{
            display:    'flex',
            alignItems: 'center',
            gap:         5,
            flexShrink:  0,
            overflowX:  'auto',
            overflowY:  'visible',
            scrollbarWidth: 'none',
            paddingBottom: 1,
          }}
        >
          {/* + Attach */}
          <CircleBtn onClick={onOpenAttachMenu} ariaLabel="Attach context">
            <Plus size={14} />
          </CircleBtn>

          {/* Thin separator */}
          <div style={{ width: 1, height: 18, background: 'var(--color-border)', flexShrink: 0 }} />

          {/* Mode selector */}
          <div style={{ position: 'relative', flexShrink: 0 }}>
            {modeOpen && (
              <ModeDropdown
                current={modeId}
                onChange={handleModeChange}
                onClose={() => setModeOpen(false)}
              />
            )}
            <button
              onClick={() => setModeOpen(o => !o)}
              aria-label="Select AI mode"
              aria-expanded={modeOpen}
              aria-haspopup="listbox"
              style={{
                display:    'inline-flex',
                alignItems: 'center',
                gap:         5,
                padding:    '4px 10px',
                borderRadius: 999,
                border: modeOpen || modeId !== 'normal'
                  ? '1px solid rgba(255,102,0,0.50)'
                  : '1px solid var(--color-border)',
                background: modeOpen || modeId !== 'normal'
                  ? 'var(--color-brand-soft)'
                  : 'var(--color-surface-hover)',
                color: modeOpen || modeId !== 'normal' ? 'var(--color-brand)' : 'var(--color-text-secondary)',
                fontSize:   12,
                fontWeight:  500,
                cursor:     'pointer',
                whiteSpace: 'nowrap',
                flexShrink:  0,
                transition: 'all 0.17s ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,102,0,0.45)'; e.currentTarget.style.color = 'var(--color-brand-hover)'; }}
              onMouseLeave={e => {
                const on = modeOpen || modeId !== 'normal';
                e.currentTarget.style.borderColor = on ? 'rgba(255,102,0,0.50)' : 'var(--color-border)';
                e.currentTarget.style.color = on ? 'var(--color-brand-hover)' : 'var(--color-text-muted)';
              }}
            >
              <span style={{ color: modeId !== 'normal' ? 'var(--color-brand)' : 'var(--color-text-secondary)', display: 'flex' }}>{activeMode.icon}</span>
              {activeMode.label}
              {modeOpen ? <ChevronUp size={10} /> : <ChevronDown size={10} />}
            </button>
          </div>

          {/* ? Reasoning toggle � always visible */}
          <PillBtn
            label="Reasoning"
            icon={<Zap size={12} />}
            active={reasoning}
            ariaLabel={reasoning ? 'Disable reasoning' : 'Enable reasoning'}
            onClick={() => {
              setReasoning(r => !r);
              // If enabling via toggle, reset mode to normal
              if (!reasoning) setModeId('normal');
            }}
          />

          {/* ?? Deep Research toggle � always visible */}
          <PillBtn
            label="Deep Research"
            icon={<Globe2 size={12} />}
            active={deepResearch}
            ariaLabel={deepResearch ? 'Disable deep research' : 'Enable deep research'}
            onClick={() => {
              setDeepResearch(d => !d);
              if (!deepResearch) setModeId('normal');
            }}
          />

          {/* Thin separator */}
          <div style={{ width: 1, height: 18, background: 'var(--color-border)', flexShrink: 0 }} />

          {/* ?? Voice */}
          <CircleBtn
            onClick={startVoice}
            ariaLabel={isListening ? 'Stop voice input' : 'Start voice input'}
            variant={isListening ? 'voice-on' : 'idle'}
            style={isListening ? { animation: 'feListenPulse 1.2s ease-in-out infinite' } : {}}
          >
            {isListening ? <MicOff size={14} /> : <Mic size={14} />}
          </CircleBtn>

          {/* ? Send / � Stop */}
          {isStreaming ? (
            <CircleBtn onClick={onStop} ariaLabel="Stop generation" variant="stop">
              <Square size={12} />
            </CircleBtn>
          ) : (
            <CircleBtn
              onClick={handleSend}
              ariaLabel="Send message"
              variant={canSend ? 'send-on' : 'send-off'}
              disabled={!canSend}
            >
              <SendHorizontal size={14} style={{ marginLeft: 1 }} />
            </CircleBtn>
          )}
        </div>
      </div>

      {/* Active-mode indicator � shown below when a mode is on */}
      {(effectiveReasoning || effectiveDeepResearch) && (
        <div style={{ display: 'flex', gap: 12, marginTop: 5, width: '100%', maxWidth: 900 }}>
          {effectiveReasoning && (
            <span style={{ fontSize: 11, color: 'rgba(255,102,0,0.65)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--color-brand)', display: 'inline-block' }} />
              Enhanced reasoning active
            </span>
          )}
          {effectiveDeepResearch && (
            <span style={{ fontSize: 11, color: 'rgba(255,102,0,0.65)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--color-brand)', display: 'inline-block' }} />
              Deep research active
            </span>
          )}
        </div>
      )}
    </div>
  );
}





