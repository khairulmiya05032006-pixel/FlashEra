import React, { useState, useEffect, useRef } from 'react';
import { Menu as MenuIcon, Search, LogOut, User as UserIcon, X, CheckSquare, FileText, File as FileIcon, ChevronRight, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { io } from 'socket.io-client';
import { Menu, MenuItem, Divider, Typography, Box } from '@mui/material';

export default function Topbar({ toggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ tasks: [], notes: [], documents: [] });
  const [loading, setLoading] = useState(false);
  const searchInputRef = useRef(null);

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const socketRef = useRef(null);

  // User Dropdown (MUI Menu state)
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  useEffect(() => {
    // Fetch initial notifications
    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications');
        if (res.data.success) {
          setNotifications(res.data.data);
        }
      } catch (err) {}
    };
    fetchNotifications();

    // Connect to Socket.IO for real-time notifications
    socketRef.current = io('/', { path: '/socket.io' });
    if (user?._id) {
      socketRef.current.emit('register-user', user._id);
    }

    socketRef.current.on('new-notification', (notification) => {
      setNotifications(prev => [notification, ...prev]);
    });

    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {}
  };

  const markAllAsRead = async () => {
    try {
      await api.post('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {}
  };

  const handleNotificationClick = (n) => {
    if (!n.read) markAsRead(n._id);
    setShowNotifications(false);
    if (n.link) navigate(n.link);
  };

  // Search Logic
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
      if (e.key === 'Escape') {
        if (showSearch) setShowSearch(false);
        if (showNotifications) setShowNotifications(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSearch, showNotifications]);

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    } else {
      setQuery('');
      setResults({ tasks: [], notes: [], documents: [] });
    }
  }, [showSearch]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ tasks: [], notes: [], documents: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    const delay = setTimeout(async () => {
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(query)}`);
        if (res.data.success) {
          setResults(res.data.data);
        }
      } catch (error) {
        console.error('Search failed', error);
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delay);
  }, [query]);

  const handleLogout = async () => {
    handleMenuClose();
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  const closeAndNavigate = (path) => {
    setShowSearch(false);
    navigate(path);
  };

  return (
    <>
      <header className="h-16 border-b border-gray-800 bg-gray-900/50 backdrop-blur-md flex items-center justify-between px-4 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleSidebar}
            aria-label="Toggle Sidebar"
            aria-expanded={false}
            className="p-2 -ml-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 md:hidden"
          >
            <MenuIcon className="w-6 h-6" aria-hidden="true" />
          </button>
          
          <button 
            onClick={() => setShowSearch(true)}
            aria-label="Open Global Search"
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 bg-gray-800/50 hover:bg-gray-800 border border-gray-700 rounded-md transition-colors w-48 md:w-64"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Search...</span>
            <span className="ml-auto text-xs border border-gray-600 px-1.5 rounded bg-gray-900 hidden md:inline-block">⌘K</span>
          </button>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          {/* Notifications Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-full text-gray-400 hover:text-white hover:bg-gray-800 transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-gray-900 animate-pulse"></span>
              )}
            </button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                <div className="absolute right-0 mt-2 w-80 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-96">
                  <div className="p-3 border-b border-gray-700 flex justify-between items-center bg-gray-900/50">
                    <h3 className="font-bold text-white">Notifications</h3>
                    {unreadCount > 0 && (
                      <button onClick={markAllAsRead} className="text-xs text-brand-accent hover:text-[#d6b01a]">
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-gray-500 text-sm">No notifications</div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n._id} 
                          onClick={() => handleNotificationClick(n)}
                          className={`p-3 border-b border-gray-700/50 cursor-pointer hover:bg-gray-700 transition-colors flex gap-3 ${!n.read ? 'bg-gray-700/30' : ''}`}
                        >
                          <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.read ? 'bg-brand-accent' : 'bg-transparent'}`}></div>
                          <div className="min-w-0">
                            <p className={`text-sm font-medium ${!n.read ? 'text-white' : 'text-gray-300'}`}>{n.title}</p>
                            <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">{n.message}</p>
                            <span className="text-[10px] text-gray-500 mt-1 block">{new Date(n.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Dropdown MUI Menu */}
          <div>
            <button 
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-800 transition-colors"
              onClick={handleMenuClick}
              aria-controls={openMenu ? 'user-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={openMenu ? 'true' : undefined}
            >
              <div className="w-8 h-8 rounded-full bg-brand-accent/20 border border-brand-accent/50 flex items-center justify-center text-brand-accent">
                <UserIcon className="w-5 h-5" />
              </div>
              <span className="hidden md:block text-sm font-medium text-gray-200">
                {user?.name}
              </span>
            </button>
            <Menu
              id="user-menu"
              anchorEl={anchorEl}
              open={openMenu}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
              sx={{ mt: 1 }}
            >
              <Box sx={{ px: 2, py: 1.5, minWidth: 200 }}>
                <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 'bold' }}>
                  {user?.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {user?.email}
                </Typography>
              </Box>
              <Divider />
              <MenuItem 
                onClick={handleLogout} 
                sx={{ 
                  color: 'error.main', 
                  gap: 1.5, 
                  py: 1.5,
                  '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.08)' } 
                }}
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </MenuItem>
            </Menu>
          </div>
        </div>
      </header>

      {/* Global Search Overlay */}
      {showSearch && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 sm:px-0">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowSearch(false)} />
          
          <div className="relative w-full max-w-2xl bg-gray-900 border border-gray-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="flex items-center px-4 border-b border-gray-800 bg-gray-800/50">
              <Search className="w-5 h-5 text-brand-accent" />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks, notes, documents..."
                className="w-full bg-transparent border-none text-white px-4 py-4 focus:outline-none placeholder-gray-500 text-lg"
              />
              {loading && <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-brand-accent border-b-2 mr-2"></div>}
              <button onClick={() => setShowSearch(false)} className="text-gray-400 hover:text-white p-2">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2 bg-gray-900">
              {!query.trim() && (
                <div className="p-8 text-center text-gray-500">
                  Type to start searching your workspace...
                </div>
              )}

              {query.trim() && !loading && 
               results.tasks.length === 0 && 
               results.notes.length === 0 && 
               results.documents.length === 0 && (
                <div className="p-8 text-center text-gray-400">
                  No results found for "{query}"
                </div>
              )}

              {results.tasks.length > 0 && (
                <div className="mb-4">
                  <div className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Tasks</div>
                  {results.tasks.map(task => (
                    <button 
                      key={task._id}
                      onClick={() => closeAndNavigate('/tasks')}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-800 flex items-center gap-3 group transition-colors"
                    >
                      <CheckSquare className="w-5 h-5 text-brand-accent opacity-70 group-hover:opacity-100" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-200 truncate">{task.title}</p>
                        {task.description && <p className="text-xs text-gray-500 truncate">{task.description}</p>}
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400" />
                    </button>
                  ))}
                </div>
              )}

              {results.notes.length > 0 && (
                <div className="mb-4">
                  <div className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Notes</div>
                  {results.notes.map(note => (
                    <button 
                      key={note._id}
                      onClick={() => closeAndNavigate(`/notes/${note._id}`)}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-800 flex items-center gap-3 group transition-colors"
                    >
                      <FileText className="w-5 h-5 text-blue-400 opacity-70 group-hover:opacity-100" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-200 truncate">{note.title || 'Untitled Note'}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400" />
                    </button>
                  ))}
                </div>
              )}

              {results.documents.length > 0 && (
                <div className="mb-2">
                  <div className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 mb-1">Documents</div>
                  {results.documents.map(doc => (
                    <button 
                      key={doc._id}
                      onClick={() => closeAndNavigate('/documents')}
                      className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-gray-800 flex items-center gap-3 group transition-colors"
                    >
                      <FileIcon className="w-5 h-5 text-green-400 opacity-70 group-hover:opacity-100" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-200 truncate">{doc.originalName}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-gray-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
