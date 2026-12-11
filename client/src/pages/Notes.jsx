import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, FileText, Trash2 } from 'lucide-react';
import api from '../services/api';

const colorClasses = {
  default: 'bg-gray-800 border-gray-700 text-gray-100',
  red: 'bg-red-900/40 border-red-800 text-red-100',
  blue: 'bg-blue-900/40 border-blue-800 text-blue-100',
  green: 'bg-green-900/40 border-green-800 text-green-100',
  yellow: 'bg-yellow-900/40 border-yellow-800 text-yellow-100',
};

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const fetchNotes = useCallback(async () => {
    try {
      let url = '/notes?limit=50';
      if (search) url += `&search=${encodeURIComponent(search)}`;
      
      const res = await api.get(url);
      if (res.data.success) {
        setNotes(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch notes', error);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const delay = setTimeout(() => {
      fetchNotes();
    }, 300);
    return () => clearTimeout(delay);
  }, [fetchNotes]);

  const handleCreateNote = async () => {
    try {
      const res = await api.post('/notes', { title: 'Untitled Note', color: 'default' });
      if (res.data.success) {
        navigate(`/notes/${res.data.data._id}`);
      }
    } catch (error) {
      console.error('Failed to create note', error);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Delete this note?')) return;
    try {
      await api.delete(`/notes/${id}`);
      fetchNotes();
    } catch (error) {
      console.error('Failed to delete note', error);
    }
  };

  const stripHtml = (html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Notes</h1>
          <p className="text-gray-400 mt-1">Capture your thoughts and ideas.</p>
        </div>
        <button 
          onClick={handleCreateNote}
          className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 max-w-max"
        >
          <Plus className="w-5 h-5" /> New Note
        </button>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
        <input 
          type="text" 
          placeholder="Search notes..." 
          className="w-full bg-gray-800 border border-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:border-brand-accent transition-colors"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-accent border-b-2"></div>
        </div>
      ) : notes.length === 0 ? (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-12 text-center">
          <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-300">No notes found</h3>
          <p className="text-gray-500 mt-2">Click "New Note" to create one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {notes.map(note => {
            const theme = colorClasses[note.color] || colorClasses.default;
            return (
              <div 
                key={note._id} 
                onClick={() => navigate(`/notes/${note._id}`)}
                className={`relative group cursor-pointer border rounded-xl p-5 h-56 flex flex-col transition-all hover:scale-[1.02] hover:shadow-lg ${theme}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg truncate pr-6">{note.title}</h3>
                  <button 
                    onClick={(e) => handleDelete(e, note._id)}
                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-1.5 bg-black/20 hover:bg-black/40 rounded-md transition-all text-white"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm opacity-80 line-clamp-5 flex-1 whitespace-pre-wrap">
                  {stripHtml(note.content || 'Empty note...')}
                </p>
                <div className="mt-4 text-xs opacity-60 flex items-center justify-between">
                  <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
