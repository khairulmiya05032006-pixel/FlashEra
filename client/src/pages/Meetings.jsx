import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Plus, Search, Calendar, Copy, Check } from 'lucide-react';
import api from '../services/api';

export default function Meetings() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  
  const [copiedCode, setCopiedCode] = useState(null);
  const [joinCode, setJoinCode] = useState('');
  
  const navigate = useNavigate();

  const fetchMeetings = async () => {
    try {
      const res = await api.get(`/meetings?search=${search}`);
      if (res.data.success) {
        setMeetings(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch meetings', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delay = setTimeout(() => fetchMeetings(), 300);
    return () => clearTimeout(delay);
  }, [search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const payload = { 
        title, 
        description, 
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : undefined 
      };
      const res = await api.post('/meetings', payload);
      if (res.data.success) {
        setShowModal(false);
        setTitle('');
        setDescription('');
        setScheduledAt('');
        fetchMeetings();
      }
    } catch (error) {
      console.error('Failed to create meeting', error);
      alert('Failed to create meeting');
    }
  };

  const handleJoinExisting = async (e) => {
    e.preventDefault();
    if (!joinCode) return;
    try {
      const res = await api.get(`/meetings/validate/${joinCode}`);
      if (res.data.success) {
        navigate(`/meetings/${joinCode}`);
      }
    } catch (err) {
      alert('Invalid room code or meeting not found.');
    }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Meetings</h1>
          <p className="text-gray-400 mt-1">Schedule and join secure P2P video calls.</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 max-w-max"
        >
          <Plus className="w-5 h-5" /> New Meeting
        </button>
      </header>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="md:w-1/3">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 shadow-sm">
            <h2 className="text-lg font-bold text-white mb-4">Join via Code</h2>
            <form onSubmit={handleJoinExisting} className="flex flex-col gap-3">
              <input 
                type="text" 
                required
                placeholder="Enter room code..." 
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent transition-colors"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
              />
              <button type="submit" className="w-full bg-gray-700 hover:bg-gray-600 text-white font-medium py-2 rounded-lg transition-colors">
                Join Meeting
              </button>
            </form>
          </div>
        </div>

        <div className="md:w-2/3 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input 
              type="text" 
              placeholder="Search scheduled meetings..." 
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-brand-accent transition-colors"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
             <div className="flex justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-accent border-b-2"></div></div>
          ) : meetings.length === 0 ? (
            <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-12 text-center">
              <Video className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-300">No meetings found</h3>
              <p className="text-gray-500 mt-2">Schedule a new meeting to get started.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {meetings.map(m => (
                <div key={m._id} className="bg-gray-800 border border-gray-700 rounded-xl p-4 flex flex-col md:flex-row md:items-center gap-4 transition-colors hover:border-gray-500">
                  <div className="flex-1">
                    <h3 className="font-medium text-lg text-white">{m.title}</h3>
                    {m.description && <p className="text-sm text-gray-400 mt-1 truncate">{m.description}</p>}
                    <div className="flex flex-wrap items-center gap-4 mt-2">
                      {m.scheduledAt && (
                        <div className="flex items-center gap-1 text-xs text-gray-500">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(m.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded font-mono border border-brand-accent/20">
                          {m.roomCode}
                        </span>
                        <button onClick={() => copyCode(m.roomCode)} className="text-gray-400 hover:text-white transition-colors">
                          {copiedCode === m.roomCode ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 flex justify-end">
                    <button 
                      onClick={() => navigate(`/meetings/${m.roomCode}`)}
                      className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                      Join Room
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Schedule Meeting</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">&times;</button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Title</label>
                <input 
                  type="text" 
                  required
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
                <textarea 
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent min-h-[80px]"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">Scheduled Time (Optional)</label>
                <input 
                  type="datetime-local" 
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:border-brand-accent [color-scheme:dark]"
                  value={scheduledAt}
                  onChange={(e) => setScheduledAt(e.target.value)}
                />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-300 hover:text-white transition-colors">Cancel</button>
                <button type="submit" className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-6 py-2 rounded-lg font-medium transition-colors">Create Meeting</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
