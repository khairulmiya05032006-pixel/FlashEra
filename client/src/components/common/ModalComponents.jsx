import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, 
  X, Check, AlertCircle, Copy, MapPin, Link2, AlignLeft
} from 'lucide-react';

/* ==========================================================================
   Date & Time Formatting Helpers
   ========================================================================== */

export function formatDateDisplay(val) {
  if (!val) return '';
  const dateStr = val.includes('T') ? val.split('T')[0] : val;
  const parts = dateStr.split('-');
  if (parts.length !== 3) return val;
  const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
  if (isNaN(d.getTime())) return val;
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-US', { month: 'short' });
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatTimeDisplay(val) {
  if (!val) return '';
  let timeStr = val.includes('T') ? val.split('T')[1] : val;
  timeStr = timeStr.slice(0, 5);
  const parts = timeStr.split(':');
  if (parts.length !== 2) return val;
  let h = parseInt(parts[0], 10);
  const m = String(parts[1]).padStart(2, '0');
  if (isNaN(h)) return val;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
}

export function toDateInputValue(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toTimeInputValue(d = new Date()) {
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(Math.floor(d.getMinutes() / 15) * 15).padStart(2, '0');
  return `${hours}:${mins}`;
}

/* ==========================================================================
   1. ModalHeader Component
   ========================================================================== */
export function ModalHeader({ icon: Icon, title, onClose }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '20px 24px',
      borderBottom: '1px solid var(--color-border)',
      flexShrink: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {Icon && (
          <div style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: 'var(--color-brand-soft)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-brand)',
            flexShrink: 0,
          }}>
            <Icon size={18} strokeWidth={2.2} />
          </div>
        )}
        <h2 style={{
          fontSize: 18,
          fontWeight: 700,
          color: 'var(--color-text-primary)',
          letterSpacing: '-0.02em',
          margin: 0,
        }}>
          {title}
        </h2>
      </div>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: 'transparent',
            border: 'none',
            color: 'var(--color-text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'var(--color-surface-hover)';
            e.currentTarget.style.color = 'var(--color-text-primary)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--color-text-secondary)';
          }}
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
}

/* ==========================================================================
   2. FlashDatePicker Component (Custom Interactive Calendar Popover)
   ========================================================================== */
export function FlashDatePicker({ 
  value, 
  onChange, 
  placeholder = 'Select date', 
  label, 
  minDate,
  disabled = false,
  error = false 
}) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef(null);

  // Parse current value or fallback to today
  const activeDate = useMemo(() => {
    if (!value) return new Date();
    const parts = (value.includes('T') ? value.split('T')[0] : value).split('-');
    if (parts.length === 3) {
      const d = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      if (!isNaN(d.getTime())) return d;
    }
    return new Date();
  }, [value]);

  const [viewYear, setViewYear] = useState(activeDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(activeDate.getMonth());

  // Keep view synchronized when value changes
  useEffect(() => {
    setViewYear(activeDate.getFullYear());
    setViewMonth(activeDate.getMonth());
  }, [activeDate]);

  // Determine whether to open upward or downward based on viewport
  useEffect(() => {
    if (open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < 290 && rect.top > 290) {
        setOpenUpward(true);
      } else {
        setOpenUpward(false);
      }
    }
  }, [open]);

  // Click outside and escape key handling
  useEffect(() => {
    if (!open) return;
    const handleDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleDown);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleSelectDay = (day) => {
    const y = viewYear;
    const m = String(viewMonth + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    onChange(`${y}-${m}-${d}`);
    setOpen(false);
  };

  const handleSelectToday = (e) => {
    e.stopPropagation();
    const now = new Date();
    onChange(toDateInputValue(now));
    setOpen(false);
  };

  // Calendar matrix calculations
  const monthName = new Date(viewYear, viewMonth, 1).toLocaleString('en-US', { month: 'long' });
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay(); // 0 = Sun

  const todayStr = toDateInputValue(new Date());
  const curValStr = value ? (value.includes('T') ? value.split('T')[0] : value) : '';

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: 12,
          fontWeight: 600,
          color: 'var(--color-text-secondary)',
          marginBottom: 6,
          letterSpacing: '0.01em',
        }}>
          {label}
        </label>
      )}

      {/* Input button displaying formatted date */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(o => !o)}
        style={{
          width: '100%',
          height: 44,
          padding: '0 14px',
          borderRadius: 10,
          background: 'var(--color-surface)',
          border: `1px solid ${error ? 'var(--color-error)' : open ? 'var(--color-brand)' : 'var(--color-border)'}`,
          boxShadow: open ? '0 0 0 3px var(--color-focus-ring)' : 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
          textAlign: 'left',
          transition: 'all 0.15s ease',
          outline: 'none',
        }}
        onMouseEnter={e => {
          if (!disabled && !open && !error) {
            e.currentTarget.style.borderColor = 'var(--color-border-strong)';
          }
        }}
        onMouseLeave={e => {
          if (!disabled && !open && !error) {
            e.currentTarget.style.borderColor = 'var(--color-border)';
          }
        }}
      >
        <CalendarIcon 
          size={16} 
          style={{ 
            color: open ? 'var(--color-brand)' : 'var(--color-text-muted)', 
            flexShrink: 0,
            transition: 'color 0.15s ease',
          }} 
        />
        <span style={{
          flex: 1,
          fontSize: 14,
          fontWeight: value ? 500 : 400,
          color: value ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {value ? formatDateDisplay(value) : placeholder}
        </span>
      </button>

      {/* Popover Dropdown */}
      {open && (
        <div style={{
          position: 'absolute',
          top: openUpward ? 'auto' : 'calc(100% + 6px)',
          bottom: openUpward ? 'calc(100% + 6px)' : 'auto',
          left: 0,
          zIndex: 9999,
          width: 280,
          background: 'var(--color-surface-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: 14,
          boxShadow: 'var(--shadow-xl)',
          padding: '14px',
          animation: 'modalFadeIn 0.15s ease',
        }}>
          {/* Month & Year header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--color-text-primary)' }}>
              {monthName} {viewYear}
            </span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button
                type="button"
                onClick={handlePrevMonth}
                style={{
                  width: 28, height: 28, borderRadius: 6,
                  background: 'var(--color-surface-secondary)', border: 'none',
                  color: 'var(--color-text-secondary)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                style={{
                  width: 28, height: 28, borderRadius: 6,
                  background: 'var(--color-surface-secondary)', border: 'none',
                  color: 'var(--color-text-secondary)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                }}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', marginBottom: 6 }}>
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w, i) => (
              <span key={i} style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)' }}>
                {w}
              </span>
            ))}
          </div>

          {/* Day Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} style={{ height: 32 }} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const y = viewYear;
              const m = String(viewMonth + 1).padStart(2, '0');
              const d = String(day).padStart(2, '0');
              const dateStr = `${y}-${m}-${d}`;
              const isSelected = dateStr === curValStr;
              const isToday = dateStr === todayStr;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  style={{
                    height: 32,
                    borderRadius: 8,
                    border: 'none',
                    background: isSelected 
                      ? 'var(--color-brand)' 
                      : isToday 
                        ? 'var(--color-brand-soft)' 
                        : 'transparent',
                    color: isSelected 
                      ? '#FFFFFF' 
                      : isToday 
                        ? 'var(--color-brand)' 
                        : 'var(--color-text-primary)',
                    fontWeight: isSelected || isToday ? 700 : 500,
                    fontSize: 12,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.1s ease',
                  }}
                  onMouseEnter={e => {
                    if (!isSelected) {
                      e.currentTarget.style.background = 'var(--color-surface-hover)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!isSelected) {
                      e.currentTarget.style.background = isToday ? 'var(--color-brand-soft)' : 'transparent';
                    }
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Today Shortcut Footer */}
          <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={handleSelectToday}
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--color-brand)',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: 6,
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-brand-soft)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   3. FlashTimePicker Component (15-Minute Interval Popover Selector)
   ========================================================================== */
export function FlashTimePicker({
  value,
  onChange,
  placeholder = 'Select time',
  label,
  disabled = false,
  error = false,
}) {
  const [open, setOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const containerRef = useRef(null);
  const listRef = useRef(null);

  // Determine whether to open upward or downward based on viewport
  useEffect(() => {
    if (open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      if (spaceBelow < 230 && rect.top > 230) {
        setOpenUpward(true);
      } else {
        setOpenUpward(false);
      }
    }
  }, [open]);

  // Generate 24-hour time slots in 15-minute increments
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 15) {
        const hh = String(h).padStart(2, '0');
        const mm = String(m).padStart(2, '0');
        const timeVal = `${hh}:${mm}`;
        slots.push({
          value: timeVal,
          label: formatTimeDisplay(timeVal),
        });
      }
    }
    return slots;
  }, []);

  // Click outside / escape
  useEffect(() => {
    if (!open) return;
    const handleDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleDown);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  // Scroll to selected time when opened
  useEffect(() => {
    if (open && listRef.current && value) {
      const selectedIndex = timeSlots.findIndex(s => s.value === value.slice(0, 5));
      if (selectedIndex >= 0) {
        const itemEl = listRef.current.children[selectedIndex];
        if (itemEl) {
          listRef.current.scrollTop = itemEl.offsetTop - 70;
        }
      }
    }
  }, [open, value, timeSlots]);

  const handleSelectTime = (tVal) => {
    onChange(tVal);
    setOpen(false);
  };

  const formattedDisplay = value ? formatTimeDisplay(value) : '';

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      {label && (
        <label style={{
          display: 'block',
          fontSize: 12,
          fontWeight: 600,
          color: 'var(--color-text-secondary)',
          marginBottom: 6,
          letterSpacing: '0.01em',
        }}>
          {label}
        </label>
      )}

      {/* Button trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(o => !o)}
        style={{
          width: '100%',
          height: 44,
          padding: '0 14px',
          borderRadius: 10,
          background: 'var(--color-surface)',
          border: `1px solid ${error ? 'var(--color-error)' : open ? 'var(--color-brand)' : 'var(--color-border)'}`,
          boxShadow: open ? '0 0 0 3px var(--color-focus-ring)' : 'none',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          cursor: disabled ? 'not-allowed' : 'pointer',
          opacity: disabled ? 0.5 : 1,
          textAlign: 'left',
          transition: 'all 0.15s ease',
          outline: 'none',
        }}
        onMouseEnter={e => {
          if (!disabled && !open && !error) {
            e.currentTarget.style.borderColor = 'var(--color-border-strong)';
          }
        }}
        onMouseLeave={e => {
          if (!disabled && !open && !error) {
            e.currentTarget.style.borderColor = 'var(--color-border)';
          }
        }}
      >
        <Clock 
          size={16} 
          style={{ 
            color: open ? 'var(--color-brand)' : 'var(--color-text-muted)', 
            flexShrink: 0,
            transition: 'color 0.15s ease',
          }} 
        />
        <span style={{
          flex: 1,
          fontSize: 14,
          fontWeight: value ? 500 : 400,
          color: value ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {formattedDisplay || placeholder}
        </span>
      </button>

      {/* Time slots popover */}
      {open && (
        <div 
          ref={listRef}
          style={{
            position: 'absolute',
            top: openUpward ? 'auto' : 'calc(100% + 6px)',
            bottom: openUpward ? 'calc(100% + 6px)' : 'auto',
            left: 0,
            zIndex: 9999,
            width: 170,
            maxHeight: 220,
            overflowY: 'auto',
            background: 'var(--color-surface-elevated)',
            border: '1px solid var(--color-border)',
            borderRadius: 12,
            boxShadow: 'var(--shadow-xl)',
            padding: 4,
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--color-border) transparent',
          }}
        >
          {timeSlots.map((slot) => {
            const isSelected = value && value.slice(0, 5) === slot.value;
            return (
              <button
                key={slot.value}
                type="button"
                onClick={() => handleSelectTime(slot.value)}
                style={{
                  width: '100%',
                  padding: '7px 12px',
                  borderRadius: 6,
                  border: 'none',
                  background: isSelected ? 'var(--color-brand)' : 'transparent',
                  color: isSelected ? '#FFFFFF' : 'var(--color-text-primary)',
                  fontSize: 13,
                  fontWeight: isSelected ? 600 : 400,
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'background 0.1s ease',
                }}
                onMouseEnter={e => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'var(--color-surface-hover)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                <span>{slot.label}</span>
                {isSelected && <Check size={14} color="#FFFFFF" strokeWidth={2.5} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   4. FormInput / FormTextarea Components
   ========================================================================== */
export function FormInput({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  autoFocus = false,
  error = false,
  icon: Icon,
  type = 'text',
  ...rest
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
      {label && (
        <label style={{
          fontSize: 12,
          fontWeight: 600,
          color: 'var(--color-text-secondary)',
          letterSpacing: '0.01em',
        }}>
          {label} {required && <span style={{ color: 'var(--color-error)' }}>*</span>}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
        {Icon && (
          <div style={{
            position: 'absolute',
            left: 14,
            color: 'var(--color-text-muted)',
            display: 'flex',
            alignItems: 'center',
            pointerEvents: 'none',
          }}>
            <Icon size={16} />
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          autoFocus={autoFocus}
          style={{
            width: '100%',
            height: 44,
            padding: Icon ? '0 14px 0 38px' : '0 14px',
            borderRadius: 10,
            background: 'var(--color-surface)',
            border: `1px solid ${error ? 'var(--color-error)' : 'var(--color-border)'}`,
            color: 'var(--color-text-primary)',
            fontSize: 14,
            outline: 'none',
            transition: 'all 0.15s ease',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'var(--color-brand)';
            e.target.style.boxShadow = '0 0 0 3px var(--color-focus-ring)';
          }}
          onBlur={e => {
            e.target.style.borderColor = error ? 'var(--color-error)' : 'var(--color-border)';
            e.target.style.boxShadow = 'none';
          }}
          {...rest}
        />
      </div>
    </div>
  );
}

export function FormTextarea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  icon: Icon,
  ...rest
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
      {label && (
        <label style={{
          fontSize: 12,
          fontWeight: 600,
          color: 'var(--color-text-secondary)',
          letterSpacing: '0.01em',
        }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', width: '100%' }}>
        {Icon && (
          <div style={{
            position: 'absolute',
            left: 14,
            top: 14,
            color: 'var(--color-text-muted)',
            pointerEvents: 'none',
          }}>
            <Icon size={16} />
          </div>
        )}
        <textarea
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          style={{
            width: '100%',
            padding: Icon ? '12px 14px 12px 38px' : '12px 14px',
            borderRadius: 10,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            color: 'var(--color-text-primary)',
            fontSize: 14,
            lineHeight: 1.5,
            outline: 'none',
            resize: 'vertical',
            minHeight: 80,
            transition: 'all 0.15s ease',
          }}
          onFocus={e => {
            e.target.style.borderColor = 'var(--color-brand)';
            e.target.style.boxShadow = '0 0 0 3px var(--color-focus-ring)';
          }}
          onBlur={e => {
            e.target.style.borderColor = 'var(--color-border)';
            e.target.style.boxShadow = 'none';
          }}
          {...rest}
        />
      </div>
    </div>
  );
}

/* ==========================================================================
   5. ModalFooter Component
   ========================================================================== */
export function ModalFooter({
  onCancel,
  submitLabel = 'Save',
  isSubmitting = false,
  onDelete,
  deleteLabel = 'Delete',
  isDeleting = false,
}) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 24px',
      borderTop: '1px solid var(--color-border)',
      background: 'var(--color-surface)',
      flexShrink: 0,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
    }}>
      <div>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            disabled={isDeleting}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              background: 'var(--color-error-soft)',
              color: 'var(--color-error)',
              border: 'none',
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {isDeleting ? 'Deleting...' : deleteLabel}
          </button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            style={{
              padding: '9px 18px',
              borderRadius: 10,
              background: 'transparent',
              border: 'none',
              color: 'var(--color-text-secondary)',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'var(--color-surface-hover)';
              e.currentTarget.style.color = 'var(--color-text-primary)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--color-text-secondary)';
            }}
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            padding: '9px 22px',
            borderRadius: 10,
            background: 'var(--color-brand)',
            color: '#FFFFFF',
            border: 'none',
            fontSize: 13,
            fontWeight: 600,
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            opacity: isSubmitting ? 0.7 : 1,
            boxShadow: 'var(--shadow-sm)',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={e => {
            if (!isSubmitting) e.currentTarget.style.background = 'var(--color-brand-hover)';
          }}
          onMouseLeave={e => {
            if (!isSubmitting) e.currentTarget.style.background = 'var(--color-brand)';
          }}
        >
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </div>
  );
}
