import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { CheckSquare, Clock, FileText, Calendar, PlusCircle, AlertCircle } from 'lucide-react';
import api from '../services/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        setError('Failed to load dashboard data.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-accent border-b-2"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 text-red-400 p-4 rounded-lg flex items-center gap-3">
        <AlertCircle className="w-5 h-5" />
        <p>{error}</p>
      </div>
    );
  }

  const taskTotal = (data.taskMetrics.TODO || 0) + (data.taskMetrics.IN_PROGRESS || 0) + (data.taskMetrics.DONE || 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 mt-1">Welcome back, {user?.name.split(' ')[0]}!</p>
        </div>
        <div className="flex gap-3">
          <Link to="/tasks" className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
            <PlusCircle className="w-4 h-4" /> New Task
          </Link>
          <Link to="/notes" className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
            <PlusCircle className="w-4 h-4" /> New Note
          </Link>
        </div>
      </header>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-4">
            <h3 className="font-medium text-sm">Total Tasks</h3>
            <CheckSquare className="w-5 h-5" />
          </div>
          <div className="text-3xl font-bold text-white">{taskTotal}</div>
        </div>
        
        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-4">
            <h3 className="font-medium text-sm text-yellow-500">In Progress</h3>
            <Clock className="w-5 h-5 text-yellow-500" />
          </div>
          <div className="text-3xl font-bold text-white">{data.taskMetrics.IN_PROGRESS || 0}</div>
        </div>

        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-4">
            <h3 className="font-medium text-sm text-green-400">Completed</h3>
            <CheckSquare className="w-5 h-5 text-green-400" />
          </div>
          <div className="text-3xl font-bold text-white">{data.taskMetrics.DONE || 0}</div>
        </div>

        <div className="bg-gray-800 rounded-xl p-5 border border-gray-700 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-4">
            <h3 className="font-medium text-sm">To Do</h3>
            <CheckSquare className="w-5 h-5" />
          </div>
          <div className="text-3xl font-bold text-white">{data.taskMetrics.TODO || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Recent Notes */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 shadow-sm flex flex-col h-96">
          <div className="p-5 border-b border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-brand-accent" />
              <h2 className="font-semibold text-white">Recent Notes</h2>
            </div>
            <Link to="/notes" className="text-xs text-brand-accent hover:underline">View All</Link>
          </div>
          <div className="p-3 flex-1 overflow-y-auto">
            {data.recentNotes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <FileText className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-sm">No notes found.</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {data.recentNotes.map(note => (
                  <li key={note._id}>
                    <Link to={`/notes/${note._id}`} className="block bg-gray-900/50 hover:bg-gray-700 p-3 rounded-lg border border-transparent hover:border-gray-600 transition-all">
                      <div className="font-medium text-gray-200 truncate">{note.title}</div>
                      <div className="text-xs text-gray-500 mt-1">Updated {new Date(note.updatedAt).toLocaleDateString()}</div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 shadow-sm flex flex-col h-96">
          <div className="p-5 border-b border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-400" />
              <h2 className="font-semibold text-white">Upcoming Events</h2>
            </div>
            <Link to="/calendar" className="text-xs text-blue-400 hover:underline">Full Calendar</Link>
          </div>
          <div className="p-3 flex-1 overflow-y-auto">
            {data.upcomingEvents.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-500">
                <Calendar className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-sm">No upcoming events.</p>
              </div>
            ) : (
              <ul className="space-y-2">
                {data.upcomingEvents.map(event => (
                  <li key={event._id} className="flex gap-4 bg-gray-900/50 p-3 rounded-lg border border-gray-700">
                    <div className="flex flex-col items-center justify-center bg-gray-800 rounded px-3 py-1 min-w-[60px] text-center border border-gray-600">
                      <span className="text-xs text-gray-400 uppercase">{new Date(event.startDate).toLocaleString('default', { month: 'short' })}</span>
                      <span className="text-lg font-bold text-white leading-none">{new Date(event.startDate).getDate()}</span>
                    </div>
                    <div className="flex flex-col justify-center overflow-hidden">
                      <div className="font-medium text-gray-200 truncate">{event.title}</div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {event.isAllDay 
                          ? 'All Day' 
                          : new Date(event.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        }
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
