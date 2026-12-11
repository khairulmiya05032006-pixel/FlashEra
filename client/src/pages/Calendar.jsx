import React, { useEffect, useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, Trash2, X } from 'lucide-react';
import api from '../services/api';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  
  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isAllDay, setIsAllDay] = useState(false);

  const fetchEvents = async (date) => {
    setLoading(true);
    try {
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
      
      // Expand range slightly to show overflow days if needed
      startOfMonth.setDate(startOfMonth.getDate() - 7);
      endOfMonth.setDate(endOfMonth.getDate() + 7);

      const res = await api.get(`/calendar?start=${startOfMonth.toISOString()}&end=${endOfMonth.toISOString()}`);
      if (res.data.success) {
        setEvents(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch events', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents(currentDate);
  }, [currentDate]);

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysCount = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    // Padding for previous month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    // Days in current month
    for (let i = 1; i <= daysCount; i++) {
      days.push(new Date(year, month, i));
    }
    return days;
  }, [currentDate]);

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  const handleToday = () => setCurrentDate(new Date());

  const openModal = (dateOrEvent = null) => {
    if (dateOrEvent instanceof Date) {
      // Create new event on specific date
      setEditingEvent(null);
      setTitle('');
      setDescription('');
      
      const tzoffset = (new Date()).getTimezoneOffset() * 60000; 
      const localISOTime = (new Date(dateOrEvent - tzoffset)).toISOString().slice(0, -1);
      
      setStartDate(localISOTime.slice(0, 16));
      setEndDate(localISOTime.slice(0, 16));
      setIsAllDay(false);
    } else if (dateOrEvent) {
      // Edit existing event
      setEditingEvent(dateOrEvent);
      setTitle(dateOrEvent.title);
      setDescription(dateOrEvent.description || '');
      setIsAllDay(dateOrEvent.isAllDay);
      
      const formatLocal = (dStr) => {
        const d = new Date(dStr);
        const tzoffset = d.getTimezoneOffset() * 60000;
        return (new Date(d.getTime() - tzoffset)).toISOString().slice(0, 16);
      };

      setStartDate(formatLocal(dateOrEvent.startDate));
      setEndDate(formatLocal(dateOrEvent.endDate));
    } else {
      // Create generic new event
      setEditingEvent(null);
      setTitle('');
      setDescription('');
      const tzoffset = (new Date()).getTimezoneOffset() * 60000; 
      const localISOTime = (new Date(Date.now() - tzoffset)).toISOString().slice(0, 16);
      setStartDate(localISOTime);
      setEndDate(localISOTime);
      setIsAllDay(false);
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEvent(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title,
        description,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        isAllDay
      };
      
      if (editingEvent) {
        await api.put(`/calendar/${editingEvent._id}`, payload);
      } else {
        await api.post('/calendar', payload);
      }
      closeModal();
      fetchEvents(currentDate);
    } catch (error) {
      console.error('Failed to save event', error);
      alert('Failed to save event');
    }
  };

  const handleDelete = async () => {
    if (!editingEvent || !window.confirm('Delete this event?')) return;
    try {
      await api.delete(`/calendar/${editingEvent._id}`);
      closeModal();
      fetchEvents(currentDate);
    } catch (error) {
      console.error('Failed to delete event', error);
    }
  };

  const isToday = (date) => {
    const today = new Date();
    return date && date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
  };

  const getEventsForDay = (date) => {
    if (!date) return [];
    return events.filter(e => {
      const eStart = new Date(e.startDate);
      return eStart.getDate() === date.getDate() && 
             eStart.getMonth() === date.getMonth() && 
             eStart.getFullYear() === date.getFullYear();
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)]">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-white min-w-[200px]">
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </h1>
          <div className="flex items-center bg-gray-800 rounded-lg border border-gray-700">
            <button onClick={handlePrevMonth} className="p-2 hover:bg-gray-700 text-gray-300 rounded-l-lg transition-colors"><ChevronLeft className="w-5 h-5" /></button>
            <button onClick={handleToday} className="px-4 py-2 hover:bg-gray-700 text-sm font-medium text-gray-200 border-l border-r border-gray-700 transition-colors">Today</button>
            <button onClick={handleNextMonth} className="p-2 hover:bg-gray-700 text-gray-300 rounded-r-lg transition-colors"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 max-w-max"
        >
          <Plus className="w-5 h-5" /> Add Event
        </button>
      </header>

      {/* Calendar Grid */}
      <div className="flex-1 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden flex flex-col min-h-[500px]">
        {/* Days Header */}
        <div className="grid grid-cols-7 bg-gray-800 border-b border-gray-700 shrink-0">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="py-3 text-center text-sm font-medium text-gray-400">
              {day}
            </div>
          ))}
        </div>
        
        {/* Days Grid */}
        <div className="grid grid-cols-7 flex-1 auto-rows-fr">
          {daysInMonth.map((date, i) => (
            <div 
              key={i} 
              onClick={() => date && openModal(date)}
              className={`min-h-[100px] border-b border-r border-gray-800/50 p-2 transition-colors
                ${date ? 'hover:bg-gray-800/30 cursor-pointer' : 'bg-gray-900/50'}
                ${isToday(date) ? 'bg-brand-accent/5' : ''}
              `}
            >
              {date && (
                <>
                  <div className={`text-right text-sm mb-1 ${isToday(date) ? 'text-brand-accent font-bold' : 'text-gray-400'}`}>
                    <span className={isToday(date) ? 'bg-brand-accent text-gray-900 w-7 h-7 inline-flex items-center justify-center rounded-full' : ''}>
                      {date.getDate()}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {getEventsForDay(date).map(e => (
                      <div 
                        key={e._id}
                        onClick={(ev) => { ev.stopPropagation(); openModal(e); }}
                        className={`text-xs px-2 py-1 rounded truncate transition-colors ${e.linkedMeetingId ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                        title={e.title}
                      >
                        {!e.isAllDay && <span className="mr-1 opacity-70">{new Date(e.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>}
                        {e.title}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Event Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center bg-gray-800/50">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-brand-accent" />
                {editingEvent ? 'Edit Event' : 'New Event'}
              </h2>
              <button onClick={closeModal} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input 
                  type="text" 
                  required
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Event title..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea 
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent min-h-[80px]"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional details..."
                />
              </div>

              <div className="flex items-center gap-2 py-2">
                <input 
                  type="checkbox" 
                  id="allDay"
                  checked={isAllDay}
                  onChange={(e) => setIsAllDay(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-brand-accent focus:ring-brand-accent focus:ring-offset-gray-900"
                />
                <label htmlFor="allDay" className="text-sm font-medium text-gray-300 cursor-pointer">All Day Event</label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Start
                  </label>
                  <input 
                    type={isAllDay ? "date" : "datetime-local"} 
                    required
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-accent [color-scheme:dark]"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> End
                  </label>
                  <input 
                    type={isAllDay ? "date" : "datetime-local"} 
                    required
                    className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-accent [color-scheme:dark]"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="pt-6 flex justify-between items-center border-t border-gray-800">
                {editingEvent ? (
                  <button 
                    type="button" 
                    onClick={handleDelete}
                    className="text-red-400 hover:text-red-300 text-sm font-medium flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </button>
                ) : <div></div>}
                <div className="flex gap-3">
                  <button 
                    type="button" 
                    onClick={closeModal}
                    className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-5 py-2 rounded-lg text-sm font-bold transition-colors"
                  >
                    Save Event
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
