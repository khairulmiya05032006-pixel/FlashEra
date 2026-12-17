import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Dialog, Snackbar, Alert } from '@mui/material';
import { 
  ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, 
  Trash2, Clock, AlignLeft, Check, Search, MapPin, Link2, AlertCircle, Copy
} from 'lucide-react';
import api from '../services/api';
import {
  ModalHeader,
  FlashDatePicker,
  FlashTimePicker,
  FormInput,
  FormTextarea,
  ModalFooter,
  toDateInputValue,
  toTimeInputValue,
} from '../components/common/ModalComponents';

const THEME = {
  canvas: 'var(--color-bg)',
  panel: 'var(--color-surface)',
  card: 'var(--color-surface-elevated)',
  border: 'var(--color-border)',
  accent: 'var(--color-brand)',
  accentHover: 'var(--color-brand-hover)',
  text: 'var(--color-text-primary)',
  muted: 'var(--color-text-muted)'
};

const CATEGORIES = {
  Work:      { label: 'Work',      color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.1)' },
  Personal:  { label: 'Personal',  color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)' },
  Meetings:  { label: 'Meetings',  color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.1)' },
  Tasks:     { label: 'Tasks',     color: 'var(--color-brand)', bg: 'rgba(255, 102, 0, 0.1)' },
};

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date()); 
  const [selectedDate, setSelectedDate] = useState(new Date()); 
  const [view, setView] = useState('Month'); 
  
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [filters, setFilters] = useState(Object.keys(CATEGORIES).reduce((acc, key) => ({...acc, [key]: true}), {}));
  const [searchQuery, setSearchQuery] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDateVal, setStartDateVal] = useState('');
  const [startTimeVal, setStartTimeVal] = useState('');
  const [endDateVal, setEndDateVal] = useState('');
  const [endTimeVal, setEndTimeVal] = useState('');
  const [isAllDay, setIsAllDay] = useState(false);
  const [category, setCategory] = useState('Work');
  const [location, setLocation] = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [dayOverflowDialog, setDayOverflowDialog] = useState({ open: false, date: null, events: [] });
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const showSnack = (m, s = 'success') => setSnack({ open: true, message: m, severity: s });

  const fetchEvents = useCallback(async (dateToFetch) => {
    setLoading(true);
    try {
      const startOfMonth = new Date(dateToFetch.getFullYear(), dateToFetch.getMonth(), 1);
      const endOfMonth = new Date(dateToFetch.getFullYear(), dateToFetch.getMonth() + 1, 0);
      startOfMonth.setDate(startOfMonth.getDate() - 14);
      endOfMonth.setDate(endOfMonth.getDate() + 14);

      const res = await api.get(`/calendar?start=${startOfMonth.toISOString()}&end=${endOfMonth.toISOString()}`);
      if (res.data.success) {
        setEvents(res.data.data.map(e => ({ ...e, category: e.category || 'Work' })));
      }
    } catch (error) {
      showSnack('Failed to fetch events', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents(currentDate);
  }, [currentDate, fetchEvents]);

  // --- Dates Helpers ---
  const isSameDay = (d1, d2) => d1 && d2 && d1.getDate() === d2.getDate() && d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear();

  const getDaysInMonth = (year, month) => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysCount = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysCount; i++) days.push(new Date(year, month, i));
    const totalCells = Math.ceil(days.length / 7) * 7;
    while (days.length < totalCells) days.push(null);
    return days;
  };

  const getDaysInWeek = (date) => {
    const d = new Date(date);
    d.setHours(0,0,0,0);
    const day = d.getDay();
    const diff = d.getDate() - day; 
    const sunday = new Date(d.setDate(diff));
    return Array.from({length: 7}, (_, i) => new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + i));
  };

  const mainGridDays = useMemo(() => getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth()), [currentDate]);

  const monthWeeks = useMemo(() => {
    const weeks = [];
    for (let i = 0; i < mainGridDays.length; i += 7) {
      weeks.push(mainGridDays.slice(i, i + 7));
    }
    return weeks;
  }, [mainGridDays]);

  // --- Navigation ---
  const handleNav = (dir) => {
    let nextDate;
    if (view === 'Month') nextDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + dir, 1);
    else if (view === 'Week') nextDate = new Date(selectedDate.getTime() + dir * 7 * 86400000);
    else if (view === 'Day') nextDate = new Date(selectedDate.getTime() + dir * 86400000);
    else if (view === 'Agenda') nextDate = new Date(selectedDate.getTime() + dir * 7 * 86400000);
    
    if (view === 'Month') {
      setCurrentDate(nextDate);
    } else {
      setSelectedDate(nextDate);
      setCurrentDate(new Date(nextDate.getFullYear(), nextDate.getMonth(), 1));
    }
  };
  const handlePrev = () => handleNav(-1);
  const handleNext = () => handleNav(1);
  const handleToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(now);
  };

  // --- Modals & Forms ---
  const openModal = (dateOrEvent = null) => {
    setFormError('');
    setCopiedLink(false);
    if (dateOrEvent instanceof Date) {
      setEditingEvent(null);
      setTitle('');
      setDescription('');
      setLocation('');
      setMeetingLink('');
      setIsAllDay(false);
      setCategory('Work');

      const d = new Date(dateOrEvent);
      if (d.getHours() === 0 && d.getMinutes() === 0) {
        d.setHours(10, 0, 0, 0);
      }
      const endD = new Date(d.getTime() + 60 * 60000);
      setStartDateVal(toDateInputValue(d));
      setStartTimeVal(toTimeInputValue(d));
      setEndDateVal(toDateInputValue(endD));
      setEndTimeVal(toTimeInputValue(endD));
    } else if (dateOrEvent && dateOrEvent._id) {
      setEditingEvent(dateOrEvent);
      setTitle(dateOrEvent.title || '');
      setDescription(dateOrEvent.description || '');
      setIsAllDay(!!dateOrEvent.isAllDay);
      setCategory(dateOrEvent.category || 'Work');
      setLocation(dateOrEvent.location || '');
      setMeetingLink(dateOrEvent.meetingLink || '');

      const startD = new Date(dateOrEvent.startDate);
      const endD = new Date(dateOrEvent.endDate || dateOrEvent.startDate);
      setStartDateVal(toDateInputValue(startD));
      setStartTimeVal(toTimeInputValue(startD));
      setEndDateVal(toDateInputValue(endD));
      setEndTimeVal(toTimeInputValue(endD));
    } else {
      setEditingEvent(null);
      setTitle('');
      setDescription('');
      setLocation('');
      setMeetingLink('');
      setIsAllDay(false);
      setCategory('Work');

      const now = new Date();
      const remainder = 15 - (now.getMinutes() % 15);
      const startD = new Date(now.getTime() + remainder * 60000);
      const endD = new Date(startD.getTime() + 60 * 60000);
      setStartDateVal(toDateInputValue(startD));
      setStartTimeVal(toTimeInputValue(startD));
      setEndDateVal(toDateInputValue(endD));
      setEndTimeVal(toTimeInputValue(endD));
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEvent(null);
    setFormError('');
  };

  const handleStartDateChange = (newDate) => {
    setStartDateVal(newDate);
    if (!endDateVal || endDateVal < newDate) {
      setEndDateVal(newDate);
    }
  };

  const handleStartTimeChange = (newTime) => {
    setStartTimeVal(newTime);
    if (startDateVal === endDateVal && newTime) {
      const parts = newTime.split(':');
      if (parts.length === 2) {
        const nextH = (parseInt(parts[0], 10) + 1) % 24;
        const nextTime = `${String(nextH).padStart(2, '0')}:${parts[1]}`;
        if (endTimeVal <= newTime) {
          setEndTimeVal(nextTime);
        }
      }
    }
  };

  const isTimeInvalid = useMemo(() => {
    if (!startDateVal || !endDateVal) return false;
    if (isAllDay) {
      return endDateVal < startDateVal;
    }
    if (!startTimeVal || !endTimeVal) return false;
    const startObj = new Date(`${startDateVal}T${startTimeVal}`);
    const endObj = new Date(`${endDateVal}T${endTimeVal}`);
    return endObj <= startObj;
  }, [isAllDay, startDateVal, startTimeVal, endDateVal, endTimeVal]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Event title is required');
      return;
    }
    if (!startDateVal || (!isAllDay && !startTimeVal)) {
      setFormError('Start date and time are required');
      return;
    }
    if (!endDateVal || (!isAllDay && !endTimeVal)) {
      setFormError('End date and time are required');
      return;
    }
    if (isTimeInvalid) {
      setFormError('End time must be after start time.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      let isoStart, isoEnd;
      if (isAllDay) {
        isoStart = new Date(`${startDateVal}T00:00:00`).toISOString();
        isoEnd = new Date(`${endDateVal}T23:59:59`).toISOString();
      } else {
        isoStart = new Date(`${startDateVal}T${startTimeVal}`).toISOString();
        isoEnd = new Date(`${endDateVal}T${endTimeVal}`).toISOString();
      }

      const payload = {
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        location: location.trim() || undefined,
        meetingLink: meetingLink.trim() || undefined,
        startDate: isoStart,
        endDate: isoEnd,
        isAllDay,
      };

      if (editingEvent) await api.put(`/calendar/${editingEvent._id}`, payload);
      else await api.post('/calendar', payload);
      showSnack(editingEvent ? 'Event updated' : 'Event created');
      setShowModal(false);
      fetchEvents(currentDate);
    } catch {
      setFormError('Failed to save event. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/calendar/${editingEvent._id}`);
      showSnack('Event deleted');
      setDeleteDialog(false);
      setShowModal(false);
      fetchEvents(currentDate);
    } catch { showSnack('Failed to delete event', 'error'); } 
    finally { setDeleting(false); }
  };

  // --- Drag and Drop ---
  const handleDragStart = (e, event) => e.dataTransfer.setData('eventId', event._id);
  
  const handleDrop = async (e, date, dropHour = null) => {
    e.preventDefault();
    const eventId = e.dataTransfer.getData('eventId');
    if (!eventId || !date) return;
    const ev = events.find(x => x._id === eventId);
    if (!ev) return;
    
    const oldStart = new Date(ev.startDate);
    const oldEnd = new Date(ev.endDate);
    const duration = oldEnd.getTime() - oldStart.getTime();
    
    const newStart = new Date(date);
    if (dropHour !== null) {
      newStart.setHours(dropHour, 0, 0);
    } else {
      newStart.setHours(oldStart.getHours(), oldStart.getMinutes(), oldStart.getSeconds());
    }
    const newEnd = new Date(newStart.getTime() + duration);

    setEvents(prev => prev.map(x => x._id === eventId ? { ...x, startDate: newStart.toISOString(), endDate: newEnd.toISOString() } : x));
    
    try {
      await api.put(`/calendar/${eventId}`, { startDate: newStart.toISOString(), endDate: newEnd.toISOString() });
      showSnack('Event rescheduled');
    } catch {
      fetchEvents(currentDate); 
      showSnack('Failed to reschedule', 'error');
    }
  };

  const handleDragOver = (e) => e.preventDefault();

  // --- Rendering Helpers ---
  const filteredEvents = useMemo(() => {
    return events.filter(e => {
      const cat = e.category || 'Work';
      if (!filters[cat]) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return e.title.toLowerCase().includes(query) || (e.description && e.description.toLowerCase().includes(query));
      }
      return true;
    });
  }, [events, filters, searchQuery]);

  const isEventAllDay = useCallback((e) => {
    if (e.isAllDay) return true;
    const start = new Date(e.startDate);
    const end = new Date(e.endDate);
    return (end.getTime() - start.getTime()) >= 24 * 3600 * 1000;
  }, []);

  const getEventsForDay = (date) => {
    if (!date) return [];
    return filteredEvents.filter(e => {
      const eStart = new Date(e.startDate);
      return eStart.getDate() === date.getDate() && eStart.getMonth() === date.getMonth() && eStart.getFullYear() === date.getFullYear();
    }).sort((a,b) => new Date(a.startDate) - new Date(b.startDate));
  };

  /**
   * Deterministic Collision Group & Lane Assignment Engine
   * Day View and Week View share this exact calculation.
   * 1. Sorts by start time, duration, title
   * 2. Detects overlapping intervals and forms connected collision clusters
   * 3. Greedily assigns the lowest available lane index
   * 4. Positions each event horizontally: left = (lane / totalLanes) * 100%, width = (1 / totalLanes) * 100%
   */
  const computeDayLayout = (timedEvents) => {
    if (!timedEvents || timedEvents.length === 0) return [];

    // 1. Normalize items and calculate visual boundaries
    const items = timedEvents.map(e => {
      const start = new Date(e.startDate);
      const end = new Date(e.endDate);
      const startMinutes = start.getHours() * 60 + start.getMinutes();
      let rawDuration = (end.getTime() - start.getTime()) / 60000;
      if (isNaN(rawDuration) || rawDuration <= 0) rawDuration = 30;
      
      // Visual minimum height 28px so short events stay readable
      const visualHeight = Math.max(rawDuration, 28);
      // Effective end for collision prevents overlapping short event cards
      const effectiveEndMinutes = Math.min(1440, Math.max(startMinutes + rawDuration, startMinutes + 28));

      return {
        event: e,
        startMinutes,
        endMinutes: Math.min(1440, startMinutes + rawDuration),
        effectiveEndMinutes,
        rawDuration,
        visualHeight,
        lane: 0,
        totalLanes: 1,
      };
    });

    // 2. Deterministic sort: start asc, duration desc (longer first), then title
    items.sort((a, b) => {
      if (a.startMinutes !== b.startMinutes) return a.startMinutes - b.startMinutes;
      const durA = a.effectiveEndMinutes - a.startMinutes;
      const durB = b.effectiveEndMinutes - b.startMinutes;
      if (durA !== durB) return durB - durA;
      return (a.event.title || '').localeCompare(b.event.title || '');
    });

    // 3. Cluster formation: group mutually overlapping events
    const clusters = [];
    let currentCluster = [];
    let clusterEnd = -1;

    for (const item of items) {
      if (currentCluster.length === 0) {
        currentCluster.push(item);
        clusterEnd = item.effectiveEndMinutes;
      } else if (item.startMinutes < clusterEnd) {
        currentCluster.push(item);
        clusterEnd = Math.max(clusterEnd, item.effectiveEndMinutes);
      } else {
        clusters.push(currentCluster);
        currentCluster = [item];
        clusterEnd = item.effectiveEndMinutes;
      }
    }
    if (currentCluster.length > 0) {
      clusters.push(currentCluster);
    }

    // 4. Assign lanes within each cluster
    const results = [];
    for (const cluster of clusters) {
      const laneEndTimes = []; // index -> last end time in this lane

      for (const item of cluster) {
        let assignedLane = -1;
        for (let i = 0; i < laneEndTimes.length; i++) {
          if (laneEndTimes[i] <= item.startMinutes) {
            assignedLane = i;
            laneEndTimes[i] = item.effectiveEndMinutes;
            break;
          }
        }
        if (assignedLane === -1) {
          assignedLane = laneEndTimes.length;
          laneEndTimes.push(item.effectiveEndMinutes);
        }
        item.lane = assignedLane;
      }

      const totalLanes = laneEndTimes.length;
      for (const item of cluster) {
        item.totalLanes = totalLanes;
        results.push(item);
      }
    }

    return results;
  };

  const CurrentTimeLine = ({ showMarker = true }) => {
    const [now, setNow] = useState(new Date());
    useEffect(() => { const t = setInterval(()=>setNow(new Date()), 60000); return ()=>clearInterval(t); }, []);
    const mins = now.getHours() * 60 + now.getMinutes();
    return (
      <div style={{ position: 'absolute', top: mins, left: 0, right: 0, height: 2, background: THEME.accent, zIndex: 5, pointerEvents: 'none' }}>
        {showMarker && (
          <div style={{
            position: 'absolute',
            left: -4,
            top: -4,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: THEME.accent,
            boxShadow: '0 0 0 2px var(--color-surface)',
          }} />
        )}
      </div>
    );
  };

  const renderTimelineEvents = (date) => {
    const dayEvents = getEventsForDay(date);
    const timed = dayEvents.filter(e => !isEventAllDay(e));
    const layoutItems = computeDayLayout(timed);

    return layoutItems.map(({ event: e, startMinutes, visualHeight, lane, totalLanes }) => {
      const start = new Date(e.startDate);
      const end = new Date(e.endDate);
      const cat = CATEGORIES[e.category || 'Work'] || CATEGORIES.Work;
      const isVeryNarrow = totalLanes >= 3;
      const isShort = visualHeight < 36;

      // Mathematically exact lane positioning with 4px gap between adjacent lanes
      const leftStyle = `calc(${(lane * 100) / totalLanes}% + 2px)`;
      const widthStyle = `calc(${100 / totalLanes}% - 4px)`;
      const timeString = `${start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} - ${end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;

      return (
        <div
          key={e._id}
          draggable
          onDragStart={(ev) => handleDragStart(ev, e)}
          onClick={(ev) => {
            ev.stopPropagation();
            openModal(e);
          }}
          title={`${e.title}\n${timeString}${e.location ? `\n📍 ${e.location}` : ''}`}
          style={{
            position: 'absolute',
            top: startMinutes,
            height: visualHeight,
            left: leftStyle,
            width: widthStyle,
            background: cat.bg,
            color: cat.color,
            border: `1px solid ${cat.color}40`,
            borderLeft: `3px solid ${cat.color}`,
            borderRadius: 6,
            padding: isVeryNarrow ? '2px 4px' : '4px 6px',
            fontSize: isVeryNarrow ? 10 : 11,
            fontWeight: 600,
            overflow: 'hidden',
            cursor: 'grab',
            zIndex: 2,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: isShort ? 'center' : 'flex-start',
            lineHeight: 1.25,
            transition: 'box-shadow 0.15s ease, filter 0.15s ease',
          }}
          onMouseEnter={ev => {
            ev.currentTarget.style.zIndex = '30';
            ev.currentTarget.style.filter = 'brightness(1.08)';
            ev.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.25)';
          }}
          onMouseLeave={ev => {
            ev.currentTarget.style.zIndex = '2';
            ev.currentTarget.style.filter = 'none';
            ev.currentTarget.style.boxShadow = 'none';
          }}
        >
          {!isShort && !isVeryNarrow && (
            <div style={{
              fontSize: 10,
              opacity: 0.85,
              marginBottom: 1,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
            </div>
          )}
          <div style={{
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis',
            overflow: 'hidden',
            color: 'var(--color-text-primary)',
            fontWeight: 600,
          }}>
            {e.title}
          </div>
          {visualHeight >= 55 && !isVeryNarrow && e.location && (
            <div style={{
              fontSize: 10,
              color: THEME.muted,
              marginTop: 'auto',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              📍 {e.location}
            </div>
          )}
        </div>
      );
    });
  };

  const TimelineGrid = ({ days }) => {
    const hours = Array.from({length: 24}, (_, i) => i);
    const anyAllDay = days.some(d => getEventsForDay(d).some(isEventAllDay));

    useEffect(() => {
      // Auto-scroll to near current time when view mounts
      const grid = document.getElementById('timeline-scroll');
      if (grid) grid.scrollTop = Math.max(0, (new Date().getHours() - 1) * 60);
    }, [view]);

    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        {/* Day Column Headers */}
        <div style={{ display: 'flex', borderBottom: `1px solid ${THEME.border}`, background: THEME.panel, flexShrink: 0, paddingRight: 7 }}>
          <div style={{ width: 60, flexShrink: 0, borderRight: `1px solid ${THEME.border}` }}></div>
          {days.map((date, i) => {
            const isTod = isSameDay(date, new Date());
            const isSel = isSameDay(date, selectedDate);
            return (
              <div
                key={i}
                onClick={() => setSelectedDate(date)}
                style={{
                  flex: 1,
                  padding: '10px 0',
                  textAlign: 'center',
                  borderRight: i < days.length - 1 ? `1px solid ${THEME.border}` : 'none',
                  cursor: 'pointer',
                  background: isSel ? 'var(--color-surface-selected)' : 'transparent',
                  transition: 'background 0.15s ease',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 600, color: THEME.muted, textTransform: 'uppercase' }}>
                  {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()]}
                </div>
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  marginTop: 4,
                  background: isTod ? THEME.accent : 'transparent',
                  color: isTod ? '#FFFFFF' : THEME.text,
                  fontWeight: 600,
                  fontSize: 14,
                }}>
                  {date.getDate()}
                </div>
              </div>
            );
          })}
        </div>

        {/* Dedicated All-Day Events Header Row */}
        {anyAllDay && (
          <div style={{
            display: 'flex',
            borderBottom: `1px solid ${THEME.border}`,
            background: THEME.panel,
            minHeight: 34,
            alignItems: 'stretch',
            flexShrink: 0,
            paddingRight: 7,
          }}>
            <div style={{
              width: 60,
              flexShrink: 0,
              borderRight: `1px solid ${THEME.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 8,
              fontSize: 10,
              fontWeight: 700,
              color: THEME.muted,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}>
              All Day
            </div>
            <div style={{ flex: 1, display: 'flex' }}>
              {days.map((date, i) => {
                const allDayList = getEventsForDay(date).filter(isEventAllDay);
                return (
                  <div
                    key={i}
                    onClick={() => {
                      const d = new Date(date);
                      d.setHours(0, 0, 0, 0);
                      const endD = new Date(d);
                      endD.setHours(23, 59, 59, 999);
                      openModal({
                        startDate: d.toISOString(),
                        endDate: endD.toISOString(),
                        isAllDay: true,
                      });
                    }}
                    style={{
                      flex: 1,
                      borderRight: i < days.length - 1 ? `1px solid ${THEME.border}` : 'none',
                      padding: '4px 6px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      cursor: 'pointer',
                      background: isSameDay(date, selectedDate) ? 'var(--color-surface-selected)' : 'transparent',
                    }}
                  >
                    {allDayList.map(e => {
                      const cat = CATEGORIES[e.category || 'Work'] || CATEGORIES.Work;
                      return (
                        <div
                          key={e._id}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            openModal(e);
                          }}
                          title={e.title}
                          style={{
                            padding: '2px 8px',
                            borderRadius: 4,
                            fontSize: 11,
                            fontWeight: 600,
                            background: cat.bg,
                            color: cat.color,
                            border: `1px solid ${cat.color}40`,
                            borderLeft: `3px solid ${cat.color}`,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            cursor: 'pointer',
                          }}
                        >
                          {e.title}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {/* Scrollable 24-Hour Timeline */}
        <div id="timeline-scroll" className="flashera-calendar-scroll" style={{ flex: 1, overflowY: 'auto', display: 'flex', position: 'relative' }}>
          <div style={{ width: 60, flexShrink: 0, borderRight: `1px solid ${THEME.border}`, background: THEME.card }}>
            {hours.map(h => (
               <div key={h} style={{ height: 60, position: 'relative' }}>
                 <span style={{ position: 'absolute', top: -8, right: 8, fontSize: 11, color: THEME.muted, fontWeight: 500 }}>
                   {h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h-12} PM`}
                 </span>
               </div>
            ))}
          </div>
          <div style={{ flex: 1, display: 'flex', position: 'relative', background: THEME.card }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', zIndex: 1 }}>
               {hours.map(h => <div key={h} style={{ height: 60, borderTop: `1px solid ${THEME.border}`, boxSizing: 'border-box' }} />)}
            </div>
            
            {days.map((date, i) => (
              <div 
                key={i} 
                onDragOver={handleDragOver}
                onDrop={(e) => {
                   const rect = e.currentTarget.getBoundingClientRect();
                   const y = e.clientY - rect.top;
                   const dropHour = Math.floor(y / 60);
                   handleDrop(e, date, dropHour);
                }}
                onClick={(e) => {
                   if (e.target !== e.currentTarget) return; // Prevent triggering if clicking event
                   const rect = e.currentTarget.getBoundingClientRect();
                   const y = e.clientY - rect.top;
                   const hour = Math.floor(y / 60);
                   const newEventDate = new Date(date);
                   newEventDate.setHours(hour, 0, 0, 0);
                   openModal(newEventDate);
                }}
                style={{ flex: 1, borderRight: i < days.length - 1 ? `1px solid ${THEME.border}` : 'none', position: 'relative', cursor: 'pointer' }}
              >
                {renderTimelineEvents(date)}
                {isSameDay(date, new Date()) && <CurrentTimeLine />}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const AgendaView = () => {
    const upcoming = filteredEvents.filter(e => new Date(e.endDate).getTime() >= new Date(selectedDate).setHours(0,0,0,0)).sort((a,b) => new Date(a.startDate) - new Date(b.startDate));
    if (upcoming.length === 0) return <div style={{ padding: 40, textAlign: 'center', color: THEME.muted }}>No upcoming events match your filters.</div>;

    const grouped = {};
    upcoming.forEach(e => {
       const d = new Date(e.startDate);
       d.setHours(0,0,0,0);
       const key = d.toISOString();
       if (!grouped[key]) grouped[key] = { date: d, events: [] };
       grouped[key].events.push(e);
    });

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32, padding: 24, overflowY: 'auto', height: '100%' }} className="no-scrollbar">
        {Object.values(grouped).map(group => {
           let dateLabel = group.date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
           if (isSameDay(group.date, new Date())) dateLabel = 'TODAY';
           else if (isSameDay(group.date, new Date(Date.now() + 86400000))) dateLabel = 'TOMORROW';

           return (
             <div key={group.date.toISOString()}>
               <div style={{ fontSize: 13, fontWeight: 700, color: THEME.muted, textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: `1px solid ${THEME.border}`, paddingBottom: 8, marginBottom: 16 }}>
                 {dateLabel}
               </div>
               <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                 {group.events.map(e => {
                   const start = new Date(e.startDate);
                   const end = new Date(e.endDate);
                   const cat = CATEGORIES[e.category || 'Work'] || CATEGORIES.Work;
                   return (
                     <div key={e._id} onClick={() => openModal(e)} style={{ display: 'flex', gap: 24, padding: 16, background: THEME.panel, border: `1px solid ${THEME.border}`, borderRadius: 12, cursor: 'pointer', transition: 'border 0.2s' }} onMouseEnter={ev=>ev.currentTarget.style.borderColor=THEME.accent} onMouseLeave={ev=>ev.currentTarget.style.borderColor=THEME.border}>
                       <div style={{ width: 100, flexShrink: 0, fontSize: 14, fontWeight: 600, color: THEME.text }}>
                         {!e.isAllDay ? start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'All Day'}
                       </div>
                       <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                         <div style={{ fontSize: 15, fontWeight: 600, color: THEME.text }}>{e.title}</div>
                         <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, color: THEME.muted }}>
                           {!e.isAllDay && <span>{start.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})} – {end.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>}
                           <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: cat.color }}><div style={{ width: 6, height: 6, borderRadius: '50%', background: cat.color }} /> {cat.label}</span>
                         </div>
                       </div>
                       <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                         {e.meetingLink && <button onClick={(ev) => { ev.stopPropagation(); window.open(e.meetingLink, '_blank'); }} style={{ padding: '6px 12px', background: THEME.accent, color: '#FFFFFF', borderRadius: 6, border: 'none', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>Join Meeting</button>}
                       </div>
                     </div>
                   );
                 })}
               </div>
             </div>
           );
        })}
      </div>
    );
  };

  const renderViewContent = () => {
    switch (view) {
      case 'Month':
        return (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
            {/* Fixed Weekday Header */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              background: THEME.panel,
              borderBottom: `1px solid ${THEME.border}`,
              flexShrink: 0,
              paddingRight: 7,
            }}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div
                  key={day}
                  style={{
                    padding: '10px 0',
                    textAlign: 'center',
                    fontSize: 12,
                    fontWeight: 600,
                    color: THEME.muted,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                  }}
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Scrollable Month Calendar Body */}
            <div
              className="flashera-calendar-scroll"
              style={{
                flex: 1,
                overflowY: 'auto',
                overflowX: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0,
              }}
            >
              {monthWeeks.map((week, weekIdx) => (
                <div
                  key={weekIdx}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(7, 1fr)',
                    flex: '1 0 115px',
                    minHeight: 115,
                    borderBottom: weekIdx < monthWeeks.length - 1 ? `1px solid ${THEME.border}` : 'none',
                  }}
                >
                  {week.map((date, colIdx) => {
                    const today = isSameDay(date, new Date());
                    const isSelected = isSameDay(date, selectedDate);
                    const dayEvents = date ? getEventsForDay(date) : [];
                    const maxVisible = dayEvents.length <= 3 ? 3 : 2;
                    const visibleEvents = dayEvents.slice(0, maxVisible);
                    const overflowCount = dayEvents.length - maxVisible;

                    return (
                      <div
                        key={colIdx}
                        onClick={() => {
                          if (date) {
                            setSelectedDate(date);
                            openModal(date);
                          }
                        }}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, date)}
                        style={{
                          padding: '6px 8px',
                          borderRight: colIdx < 6 ? `1px solid ${THEME.border}` : 'none',
                          background: date ? (isSelected ? 'var(--color-surface-selected)' : 'transparent') : THEME.panel,
                          cursor: date ? 'pointer' : 'default',
                          transition: 'background 0.15s ease',
                          position: 'relative',
                          display: 'flex',
                          flexDirection: 'column',
                          minHeight: 0,
                          overflow: 'hidden',
                        }}
                        onMouseEnter={e => {
                          if (date && !isSelected) {
                            e.currentTarget.style.background = 'var(--color-surface-hover)';
                          }
                        }}
                        onMouseLeave={e => {
                          if (date && !isSelected) {
                            e.currentTarget.style.background = 'transparent';
                          }
                        }}
                      >
                        {date && (
                          <>
                            {/* Day Header Row */}
                            <div style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              marginBottom: 4,
                              flexShrink: 0,
                            }}>
                              <span
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedDate(date);
                                }}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  width: 24,
                                  height: 24,
                                  borderRadius: '50%',
                                  fontSize: 12,
                                  fontWeight: today ? 700 : 500,
                                  background: today ? THEME.accent : (isSelected ? 'rgba(232, 80, 2, 0.15)' : 'transparent'),
                                  color: today ? '#FFFFFF' : (isSelected ? THEME.accent : THEME.text),
                                  transition: 'all 0.15s ease',
                                }}
                              >
                                {date.getDate()}
                              </span>
                              {dayEvents.length > 0 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDayOverflowDialog({
                                      open: true,
                                      date,
                                      events: dayEvents,
                                    });
                                  }}
                                  title="View all events for this day"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: '1px 6px',
                                    borderRadius: 10,
                                    fontSize: 10,
                                    fontWeight: 600,
                                    background: 'var(--color-surface-secondary)',
                                    color: THEME.muted,
                                    border: '1px solid var(--color-border)',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                    lineHeight: 1.2,
                                  }}
                                  onMouseEnter={e => {
                                    e.currentTarget.style.color = THEME.accent;
                                    e.currentTarget.style.borderColor = THEME.accent;
                                  }}
                                  onMouseLeave={e => {
                                    e.currentTarget.style.color = THEME.muted;
                                    e.currentTarget.style.borderColor = 'var(--color-border)';
                                  }}
                                >
                                  {dayEvents.length}
                                </button>
                              )}
                            </div>

                            {/* Rendered Event Chips (limited to 3) */}
                            <div style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 3,
                              overflow: 'hidden',
                              flex: 1,
                            }}>
                              {visibleEvents.map(e => {
                                const cat = CATEGORIES[e.category || 'Work'] || CATEGORIES.Work;
                                return (
                                  <div
                                    key={e._id}
                                    draggable
                                    onDragStart={(ev) => handleDragStart(ev, e)}
                                    onClick={(ev) => {
                                      ev.stopPropagation();
                                      openModal(e);
                                    }}
                                    title={`${e.title}${!e.isAllDay ? ` (${new Date(e.startDate).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })})` : ' (All Day)'}`}
                                    style={{
                                      padding: '2px 6px',
                                      borderRadius: 4,
                                      fontSize: 11,
                                      fontWeight: 500,
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      background: cat.bg,
                                      color: cat.color,
                                      border: `1px solid ${cat.color}30`,
                                      borderLeft: `3px solid ${cat.color}`,
                                      cursor: 'grab',
                                      transition: 'filter 0.15s ease',
                                      lineHeight: 1.3,
                                      flexShrink: 0,
                                    }}
                                    onMouseEnter={ev => ev.currentTarget.style.filter = 'brightness(1.15)'}
                                    onMouseLeave={ev => ev.currentTarget.style.filter = 'none'}
                                  >
                                    {!e.isAllDay && (
                                      <span style={{ opacity: 0.85, marginRight: 4, fontSize: 10 }}>
                                        {new Date(e.startDate).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                                      </span>
                                    )}
                                    <span style={{ color: 'var(--color-text-primary)' }}>{e.title}</span>
                                  </div>
                                );
                              })}

                              {/* Overflow "+ X more" Indicator */}
                              {overflowCount > 0 && (
                                <button
                                  type="button"
                                  onClick={(ev) => {
                                    ev.stopPropagation();
                                    setDayOverflowDialog({
                                      open: true,
                                      date,
                                      events: dayEvents,
                                    });
                                  }}
                                  style={{
                                    alignSelf: 'flex-start',
                                    padding: '2px 8px',
                                    borderRadius: 4,
                                    fontSize: 10,
                                    fontWeight: 700,
                                    color: 'var(--color-brand)',
                                    background: 'var(--color-brand-soft)',
                                    border: '1px solid rgba(232, 80, 2, 0.25)',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                    marginTop: 2,
                                    flexShrink: 0,
                                    lineHeight: 1.2,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 3,
                                  }}
                                  onMouseEnter={ev => {
                                    ev.currentTarget.style.background = 'rgba(232, 80, 2, 0.2)';
                                  }}
                                  onMouseLeave={ev => {
                                    ev.currentTarget.style.background = 'var(--color-brand-soft)';
                                  }}
                                >
                                  +{overflowCount} more
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );
      case 'Week': return <TimelineGrid days={getDaysInWeek(selectedDate)} />;
      case 'Day': return <TimelineGrid days={[selectedDate]} />;
      case 'Agenda': return <AgendaView />;
      default: return null;
    }
  };

  const getHeaderTitle = () => {
    if (view === 'Month' || view === 'Week' || view === 'Agenda') return currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
    return selectedDate.toLocaleString('default', { weekday: 'long', month: 'long', day: 'numeric' });
  };

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: THEME.canvas, minHeight: 0, overflow: 'hidden' }}>
      <style>{`
        .flashera-calendar-scroll {
          scrollbar-width: thin;
          scrollbar-color: var(--color-border-strong) var(--color-surface-secondary);
        }
        .flashera-calendar-scroll::-webkit-scrollbar {
          width: 7px;
          height: 7px;
        }
        .flashera-calendar-scroll::-webkit-scrollbar-track {
          background: var(--color-surface-secondary);
          border-radius: 4px;
        }
        .flashera-calendar-scroll::-webkit-scrollbar-thumb {
          background: var(--color-border-strong);
          border-radius: 4px;
          transition: background 0.15s ease;
        }
        .flashera-calendar-scroll::-webkit-scrollbar-thumb:hover {
          background: var(--color-text-muted);
        }
        [data-theme='light'] .flashera-calendar-scroll::-webkit-scrollbar-track {
          background: #F2F2EF !important;
        }
        [data-theme='light'] .flashera-calendar-scroll::-webkit-scrollbar-thumb {
          background: #C9C9C4 !important;
        }
        [data-theme='light'] .flashera-calendar-scroll::-webkit-scrollbar-thumb:hover {
          background: #B6B6B0 !important;
        }
      `}</style>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: THEME.muted, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Calendar</div>
            <h1 style={{ fontSize: 28, fontWeight: 700, color: THEME.text, margin: 0, lineHeight: 1.2 }}>{getHeaderTitle()}</h1>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', background: THEME.card, border: `1px solid ${THEME.border}`, borderRadius: 8, overflow: 'hidden', marginLeft: 16 }}>
            <button onClick={handlePrev} style={{ background: 'transparent', border: 'none', borderRight: `1px solid ${THEME.border}`, padding: '8px 12px', color: THEME.muted, cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.color=THEME.text} onMouseLeave={e => e.currentTarget.style.color=THEME.muted}><ChevronLeft size={18} /></button>
            <button onClick={handleToday} style={{ background: 'transparent', border: 'none', padding: '8px 16px', fontSize: 13, fontWeight: 600, color: THEME.text, cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.color=THEME.accent} onMouseLeave={e => e.currentTarget.style.color=THEME.text}>Today</button>
            <button onClick={handleNext} style={{ background: 'transparent', border: 'none', borderLeft: `1px solid ${THEME.border}`, padding: '8px 12px', color: THEME.muted, cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.color=THEME.text} onMouseLeave={e => e.currentTarget.style.color=THEME.muted}><ChevronRight size={18} /></button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <select value={view} onChange={(e) => setView(e.target.value)} style={{ background: THEME.card, border: `1px solid ${THEME.border}`, borderRadius: 8, padding: '8px 32px 8px 16px', color: THEME.text, fontSize: 14, outline: 'none', appearance: 'none', cursor: 'pointer' }}>
            <option value="Month">Month View</option>
            <option value="Week">Week View</option>
            <option value="Day">Day View</option>
            <option value="Agenda">Agenda</option>
          </select>
          
          <button onClick={() => openModal()} style={{ padding: '8px 16px', borderRadius: 8, background: THEME.accent, color: '#FFFFFF', fontWeight: 600, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, border: 'none' }}>
            <Plus size={18} /> Create Event
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flex: 1, gap: 24, minHeight: 0 }}>
        
        {/* Left Panel */}
        <div style={{ width: 260, display: 'flex', flexDirection: 'column', gap: 24, flexShrink: 0, overflowY: 'auto' }} className="no-scrollbar">
          
          {/* Mini Calendar */}
          <div style={{ background: THEME.card, border: `1px solid ${THEME.border}`, borderRadius: 16, padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 14, fontWeight: 600, color: THEME.text }}>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))} style={{ background: 'transparent', border: 'none', color: THEME.muted, cursor: 'pointer', padding: 2 }}><ChevronLeft size={16} /></button>
                <button onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))} style={{ background: 'transparent', border: 'none', color: THEME.muted, cursor: 'pointer', padding: 2 }}><ChevronRight size={16} /></button>
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, textAlign: 'center', fontSize: 11, fontWeight: 600, color: THEME.muted, marginBottom: 8 }}>
              {['S','M','T','W','T','F','S'].map((d, i) => <div key={i}>{d}</div>)}
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
              {mainGridDays.map((date, i) => {
                if (!date) return <div key={i} />;
                const isSelected = isSameDay(date, selectedDate);
                const isTod = isSameDay(date, new Date());
                return (
                  <button 
                    key={i} 
                    onClick={() => { setSelectedDate(date); setCurrentDate(new Date(date.getFullYear(), date.getMonth(), 1)); }}
                    style={{
                      aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: isSelected ? THEME.accent : (isTod ? 'rgba(255,102,0,0.1)' : 'transparent'),
                      color: isSelected ? 'var(--color-bg)' : (isTod ? THEME.accent : THEME.text),
                      borderRadius: '50%', border: 'none', fontSize: 12, fontWeight: 500, cursor: 'pointer'
                    }}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search & Filters */}
          <div style={{ background: THEME.card, border: `1px solid ${THEME.border}`, borderRadius: 16, padding: '16px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} color={THEME.muted} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input type="text" placeholder="Search events..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} style={{ width: '100%', background: THEME.panel, border: `1px solid ${THEME.border}`, borderRadius: 8, padding: '8px 12px 8px 32px', color: THEME.text, fontSize: 13, outline: 'none' }} />
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: THEME.muted, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>My Calendars</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {Object.entries(CATEGORIES).map(([key, cat]) => (
                  <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                    <div style={{ width: 16, height: 16, borderRadius: 4, border: `2px solid ${cat.color}`, background: filters[key] ? cat.color : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                      {filters[key] && <Check size={10} color="var(--color-bg)" strokeWidth={3} />}
                    </div>
                    <input type="checkbox" checked={filters[key]} onChange={() => setFilters(p => ({...p, [key]: !p[key]}))} style={{ display: 'none' }} />
                    <span style={{ fontSize: 13, color: THEME.text, fontWeight: 500 }}>{cat.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: THEME.card, border: `1px solid ${THEME.border}`, borderRadius: 16, overflow: 'hidden' }}>
          {renderViewContent()}
        </div>

      </div>

      {/* Redesigned Theme-Aware Event Modal */}
      <Dialog 
        open={showModal} 
        onClose={closeModal} 
        maxWidth="sm" 
        fullWidth 
        PaperProps={{ 
          sx: { 
            bgcolor: 'var(--color-surface)', 
            backgroundImage: 'none', 
            border: '1px solid var(--color-border)', 
            borderRadius: '20px',
            boxShadow: 'var(--shadow-xl)',
            maxHeight: 'calc(100vh - 48px)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            margin: '24px auto',
          } 
        }}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', maxHeight: 'calc(100vh - 48px)', overflow: 'hidden', margin: 0 }}>
          <ModalHeader 
            icon={CalendarIcon}
            title={editingEvent ? 'Edit Event' : 'New Event'}
            onClose={closeModal}
          />

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            padding: '16px 20px',
            overflowY: 'auto',
            flex: 1,
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--color-border) transparent',
          }}>
            {/* Title field */}
            <FormInput 
              label="Event title"
              required
              autoFocus
              placeholder="e.g. Design Review, Team Lunch, Sprint Planning..."
              value={title}
              onChange={e => { setTitle(e.target.value); setFormError(''); }}
              error={!!formError && !title.trim()}
            />

            {/* Scheduling Block */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 12,
              background: 'var(--color-surface-secondary)',
              border: '1px solid var(--color-border)',
            }}>
              {/* All Day Toggle */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  All-day event
                </span>
                <label style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={isAllDay}
                    onChange={e => setIsAllDay(e.target.checked)}
                    style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                  />
                  <div style={{
                    width: 36,
                    height: 20,
                    borderRadius: 10,
                    background: isAllDay ? 'var(--color-brand)' : 'var(--color-border-strong)',
                    position: 'relative',
                    transition: 'background 0.2s ease',
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: 2,
                      left: isAllDay ? 18 : 2,
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      transition: 'left 0.2s ease',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                    }} />
                  </div>
                </label>
              </div>

              {/* Start & End Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {/* Start Row */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Start
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: isAllDay ? '1fr' : '1.3fr 1fr', gap: 8 }}>
                    <FlashDatePicker
                      value={startDateVal}
                      onChange={handleStartDateChange}
                      placeholder="Start date"
                    />
                    {!isAllDay && (
                      <FlashTimePicker
                        value={startTimeVal}
                        onChange={handleStartTimeChange}
                        placeholder="Start time"
                      />
                    )}
                  </div>
                </div>

                {/* End Row */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    End
                  </label>
                  <div style={{ display: 'grid', gridTemplateColumns: isAllDay ? '1fr' : '1.3fr 1fr', gap: 8 }}>
                    <FlashDatePicker
                      value={endDateVal}
                      onChange={setEndDateVal}
                      placeholder="End date"
                      error={isTimeInvalid}
                    />
                    {!isAllDay && (
                      <FlashTimePicker
                        value={endTimeVal}
                        onChange={setEndTimeVal}
                        placeholder="End time"
                        error={isTimeInvalid}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Validation Warning */}
              {isTimeInvalid && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  color: 'var(--color-error)',
                  fontSize: 12,
                  fontWeight: 500,
                }}>
                  <AlertCircle size={14} />
                  <span>End time must be after start time.</span>
                </div>
              )}
            </div>

            {/* Category selection */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', letterSpacing: '0.01em' }}>
                Calendar category
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {Object.entries(CATEGORIES).map(([key, cat]) => {
                  const isSelected = category === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCategory(key)}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 8,
                        fontSize: 12,
                        fontWeight: isSelected ? 600 : 500,
                        border: isSelected ? `1.5px solid ${cat.color}` : '1px solid var(--color-border)',
                        background: isSelected ? cat.bg : 'var(--color-surface)',
                        color: isSelected ? cat.color : 'var(--color-text-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={e => {
                        if (!isSelected) {
                          e.currentTarget.style.borderColor = 'var(--color-border-strong)';
                          e.currentTarget.style.background = 'var(--color-surface-hover)';
                        }
                      }}
                      onMouseLeave={e => {
                        if (!isSelected) {
                          e.currentTarget.style.borderColor = 'var(--color-border)';
                          e.currentTarget.style.background = 'var(--color-surface)';
                        }
                      }}
                    >
                      <span style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: cat.color,
                        flexShrink: 0,
                      }} />
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Location & Meeting Link (Side by side 2-column grid) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              <FormInput 
                label="Location (optional)"
                placeholder="Physical location or room..."
                value={location}
                onChange={e => setLocation(e.target.value)}
                icon={MapPin}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-secondary)', letterSpacing: '0.01em' }}>
                  Meeting link (optional)
                </label>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <FormInput 
                      placeholder="Zoom, Meet, or FlashEra link..."
                      value={meetingLink}
                      onChange={e => setMeetingLink(e.target.value)}
                      icon={Link2}
                    />
                  </div>
                  {meetingLink && (
                    <button
                      type="button"
                      title="Copy meeting link"
                      onClick={() => {
                        navigator.clipboard.writeText(meetingLink);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      style={{
                        height: 44,
                        padding: '0 10px',
                        borderRadius: 10,
                        border: '1px solid var(--color-border)',
                        background: copiedLink ? 'var(--color-brand-soft)' : 'var(--color-surface)',
                        color: copiedLink ? 'var(--color-brand)' : 'var(--color-text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                        flexShrink: 0,
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <FormTextarea 
              label="Description (optional)"
              placeholder="Add event notes, details, or agenda..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
            />

            {formError && (
              <div style={{ color: 'var(--color-error)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertCircle size={15} /> {formError}
              </div>
            )}
          </div>

          <ModalFooter 
            onCancel={closeModal}
            submitLabel={editingEvent ? 'Save Changes' : 'Create Event'}
            isSubmitting={saving}
            onDelete={editingEvent ? () => setDeleteDialog(true) : undefined}
            deleteLabel="Delete"
          />
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog 
        open={deleteDialog} 
        onClose={() => setDeleteDialog(false)} 
        maxWidth="xs" 
        fullWidth 
        PaperProps={{ 
          sx: { 
            bgcolor: 'var(--color-surface)', 
            backgroundImage: 'none', 
            border: '1px solid var(--color-border)', 
            borderRadius: '24px',
            boxShadow: 'var(--shadow-xl)',
            overflow: 'hidden'
          } 
        }}
      >
        <ModalHeader 
          icon={Trash2}
          title="Delete Event?"
          onClose={() => setDeleteDialog(false)}
        />
        <div style={{ padding: '24px' }}>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 14, margin: 0, lineHeight: 1.5 }}>
            Are you sure you want to delete <strong style={{ color: 'var(--color-text-primary)' }}>{editingEvent?.title || 'this event'}</strong>? This action cannot be undone.
          </p>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 10,
          padding: '16px 24px',
          borderTop: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
        }}>
          <button
            type="button"
            onClick={() => setDeleteDialog(false)}
            style={{
              padding: '9px 18px',
              borderRadius: 10,
              background: 'transparent',
              border: 'none',
              color: 'var(--color-text-secondary)',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            style={{
              padding: '9px 20px',
              borderRadius: 10,
              background: 'var(--color-error)',
              color: '#FFFFFF',
              border: 'none',
              fontSize: 13,
              fontWeight: 600,
              cursor: deleting ? 'not-allowed' : 'pointer',
              opacity: deleting ? 0.7 : 1,
            }}
          >
            {deleting ? 'Deleting...' : 'Delete Event'}
          </button>
        </div>
      </Dialog>

      {/* Month View Day Overflow Dialog */}
      <Dialog
        open={dayOverflowDialog.open}
        onClose={() => setDayOverflowDialog({ open: false, date: null, events: [] })}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'var(--color-surface)',
            backgroundImage: 'none',
            border: '1px solid var(--color-border)',
            borderRadius: '20px',
            boxShadow: 'var(--shadow-xl)',
            overflow: 'hidden',
          }
        }}
      >
        <ModalHeader
          icon={CalendarIcon}
          title={dayOverflowDialog.date ? dayOverflowDialog.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : 'Events'}
          onClose={() => setDayOverflowDialog({ open: false, date: null, events: [] })}
        />
        <div
          style={{
            padding: '16px 20px',
            maxHeight: 380,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
          className="flashera-calendar-scroll"
        >
          <div style={{ fontSize: 12, fontWeight: 600, color: THEME.muted, marginBottom: 4 }}>
            {dayOverflowDialog.events.length} {dayOverflowDialog.events.length === 1 ? 'event' : 'events'} on this day
          </div>
          {dayOverflowDialog.events.map(e => {
            const cat = CATEGORIES[e.category || 'Work'] || CATEGORIES.Work;
            const start = new Date(e.startDate);
            const end = new Date(e.endDate);
            return (
              <div
                key={e._id}
                onClick={() => {
                  setDayOverflowDialog({ open: false, date: null, events: [] });
                  openModal(e);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'var(--color-surface-secondary)',
                  border: '1px solid var(--color-border)',
                  borderLeft: `4px solid ${cat.color}`,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={ev => {
                  ev.currentTarget.style.borderColor = cat.color;
                  ev.currentTarget.style.background = 'var(--color-surface-hover)';
                }}
                onMouseLeave={ev => {
                  ev.currentTarget.style.borderColor = 'var(--color-border)';
                  ev.currentTarget.style.background = 'var(--color-surface-secondary)';
                }}
              >
                <div style={{ minWidth: 0, flex: 1, marginRight: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: THEME.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {e.title}
                  </div>
                  <div style={{ fontSize: 11, color: THEME.muted, marginTop: 2 }}>
                    {!e.isAllDay ? `${start.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} – ${end.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}` : 'All Day'}
                  </div>
                </div>
                <span style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: cat.color,
                  background: cat.bg,
                  padding: '2px 8px',
                  borderRadius: 6,
                  flexShrink: 0,
                }}>
                  {cat.label}
                </span>
              </div>
            );
          })}
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 20px',
          borderTop: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
        }}>
          <button
            type="button"
            onClick={() => {
              const d = dayOverflowDialog.date;
              setDayOverflowDialog({ open: false, date: null, events: [] });
              if (d) openModal(d);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 8,
              background: THEME.accent,
              color: '#FFFFFF',
              fontSize: 12,
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <Plus size={14} /> Add Event
          </button>
          <button
            type="button"
            onClick={() => setDayOverflowDialog({ open: false, date: null, events: [] })}
            style={{
              padding: '7px 14px',
              borderRadius: 8,
              background: 'transparent',
              border: '1px solid var(--color-border)',
              color: THEME.muted,
              fontSize: 12,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Close
          </button>
        </div>
      </Dialog>

      <Snackbar open={snack.open} autoHideDuration={3500} onClose={() => setSnack(s => ({ ...s, open: false }))} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snack.severity} sx={{ bgcolor: THEME.card, color: THEME.text, border: `1px solid ${THEME.border}` }}>{snack.message}</Alert>
      </Snackbar>
    </div>
  );
}






