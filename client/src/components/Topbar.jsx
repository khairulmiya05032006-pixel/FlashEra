import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { io } from 'socket.io-client';
import { 
  Menu as MenuMui, 
  MenuItem, 
  Divider, 
  Typography, 
  Box, 
  IconButton, 
  InputBase,
  Dialog,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  CircularProgress,
  Badge,
  Paper,
  Button
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import NotificationsIcon from '@mui/icons-material/Notifications';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import CloseIcon from '@mui/icons-material/Close';
import LogoutIcon from '@mui/icons-material/Logout';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import DescriptionIcon from '@mui/icons-material/Description';
import FolderIcon from '@mui/icons-material/Folder';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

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
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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
      <header className="h-16 border-b border-[#26313D] bg-[#16222F]/90 backdrop-blur-md flex items-center justify-between px-4 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <IconButton onClick={toggleSidebar} sx={{ color: 'text.secondary', display: { md: 'none' } }}>
            <MenuIcon />
          </IconButton>
        </div>

        {/* Desktop Search Trigger */}
        <Box sx={{ flex: 1, maxWidth: 600, display: { xs: 'none', md: 'flex' }, mx: 4 }}>
          <Button
            onClick={() => setShowSearch(true)}
            startIcon={<SearchIcon />}
            sx={{
              width: '100%',
              justifyContent: 'flex-start',
              bgcolor: 'rgba(255,255,255,0.05)',
              color: 'text.secondary',
              textTransform: 'none',
              px: 2,
              py: 1,
              borderRadius: 2,
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': { bgcolor: 'rgba(255,255,255,0.1)', borderColor: 'text.secondary' }
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <Typography variant="body2">Search workspace...</Typography>
              <Box sx={{ display: 'flex', gap: 0.5 }}>
                <Box sx={{ bgcolor: 'rgba(0,0,0,0.3)', px: 0.8, py: 0.3, borderRadius: 1, fontSize: 11, fontWeight: 'bold' }}>⌘</Box>
                <Box sx={{ bgcolor: 'rgba(0,0,0,0.3)', px: 0.8, py: 0.3, borderRadius: 1, fontSize: 11, fontWeight: 'bold' }}>K</Box>
              </Box>
            </Box>
          </Button>
        </Box>

        {/* Mobile Search Trigger */}
        <IconButton onClick={() => setShowSearch(true)} sx={{ color: 'text.secondary', display: { md: 'none' } }}>
          <SearchIcon />
        </IconButton>

        <div className="flex items-center gap-2">
          {/* Notifications */}
          <div className="relative">
            <IconButton onClick={() => setShowNotifications(!showNotifications)} sx={{ color: 'text.secondary' }}>
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                <div className="absolute right-0 mt-2 w-80 bg-[#1C2A3A] border border-[#26313D] rounded-xl shadow-2xl z-50 overflow-hidden">
                  <div className="p-3 border-b border-[#26313D] flex items-center justify-between bg-[#16222F]">
                    <h3 className="font-semibold text-white">Notifications</h3>
                    {unreadCount > 0 && (
                      <button onClick={markAllAsRead} className="text-xs text-[#F3CA20] hover:underline">
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-gray-500 text-sm">
                        No notifications right now
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div 
                          key={n._id}
                          onClick={() => handleNotificationClick(n)}
                          className={`p-3 border-b border-[#26313D] last:border-0 cursor-pointer hover:bg-white/5 flex gap-3 ${!n.read ? 'bg-[#1C2A3A]' : 'opacity-70'}`}
                        >
                          <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${!n.read ? 'bg-[#F3CA20]' : 'bg-transparent'}`}></div>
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

          {/* User Dropdown */}
          <IconButton onClick={handleMenuClick} sx={{ color: '#F3CA20', bgcolor: 'rgba(243, 202, 32, 0.1)', '&:hover': { bgcolor: 'rgba(243, 202, 32, 0.2)' } }}>
            <AccountCircleIcon />
          </IconButton>
          
          <MenuMui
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
              sx={{ color: 'error.main', gap: 1.5, py: 1.5, '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.08)' } }}
            >
              <LogoutIcon fontSize="small" />
              Sign out
            </MenuItem>
          </MenuMui>
        </div>
      </header>

      {/* Global Search Dialog */}
      <Dialog 
        open={showSearch} 
        onClose={() => setShowSearch(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: '#16222F',
            backgroundImage: 'none',
            borderRadius: 2,
            border: '1px solid #26313D',
            mt: '10vh',
            alignSelf: 'flex-start'
          }
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1, borderBottom: '1px solid #26313D', bgcolor: 'rgba(0,0,0,0.2)' }}>
          <SearchIcon sx={{ color: '#F3CA20', mr: 2 }} />
          <InputBase
            autoFocus
            fullWidth
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, notes, documents..."
            sx={{ color: 'text.primary', fontSize: '1.1rem', py: 1 }}
          />
          {loading && <CircularProgress size={20} sx={{ color: '#F3CA20', mx: 2 }} />}
          <Box sx={{ display: 'flex', gap: 0.5, mr: 2 }}>
            <Box sx={{ bgcolor: 'rgba(255,255,255,0.1)', px: 0.8, py: 0.3, borderRadius: 1, fontSize: 11, fontWeight: 'bold', color: 'text.secondary' }}>ESC</Box>
          </Box>
        </Box>

        <Box sx={{ p: 2, minHeight: 300, maxHeight: '60vh', overflowY: 'auto' }}>
          {!query.trim() && (
            <Box sx={{ p: 8, textAlign: 'center', color: 'text.secondary' }}>
              <Typography>Type to start searching your workspace...</Typography>
            </Box>
          )}

          {query.trim() && !loading && results.tasks.length === 0 && results.notes.length === 0 && results.documents.length === 0 && (
            <Box sx={{ p: 8, textAlign: 'center', color: 'text.secondary' }}>
              <Typography>No results found for "{query}"</Typography>
            </Box>
          )}

          {results.tasks.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="overline" sx={{ px: 2, color: 'text.secondary', fontWeight: 'bold' }}>Tasks</Typography>
              <List disablePadding>
                {results.tasks.map(task => (
                  <ListItemButton key={task._id} onClick={() => closeAndNavigate('/tasks')} sx={{ borderRadius: 1, mb: 0.5 }}>
                    <ListItemIcon><TaskAltIcon sx={{ color: '#F3CA20' }} /></ListItemIcon>
                    <ListItemText 
                      primary={task.title} 
                      secondary={task.description}
                      primaryTypographyProps={{ color: 'text.primary', noWrap: true }}
                      secondaryTypographyProps={{ noWrap: true }}
                    />
                    <ChevronRightIcon sx={{ color: 'text.secondary' }} />
                  </ListItemButton>
                ))}
              </List>
            </Box>
          )}

          {results.notes.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="overline" sx={{ px: 2, color: 'text.secondary', fontWeight: 'bold' }}>Notes</Typography>
              <List disablePadding>
                {results.notes.map(note => (
                  <ListItemButton key={note._id} onClick={() => closeAndNavigate(`/notes/${note._id}`)} sx={{ borderRadius: 1, mb: 0.5 }}>
                    <ListItemIcon><DescriptionIcon sx={{ color: '#60A5FA' }} /></ListItemIcon>
                    <ListItemText 
                      primary={note.title || 'Untitled Note'} 
                      primaryTypographyProps={{ color: 'text.primary', noWrap: true }}
                    />
                    <ChevronRightIcon sx={{ color: 'text.secondary' }} />
                  </ListItemButton>
                ))}
              </List>
            </Box>
          )}

          {results.documents.length > 0 && (
            <Box sx={{ mb: 3 }}>
              <Typography variant="overline" sx={{ px: 2, color: 'text.secondary', fontWeight: 'bold' }}>Documents</Typography>
              <List disablePadding>
                {results.documents.map(doc => (
                  <ListItemButton key={doc._id} onClick={() => closeAndNavigate('/documents')} sx={{ borderRadius: 1, mb: 0.5 }}>
                    <ListItemIcon><FolderIcon sx={{ color: '#4ADE80' }} /></ListItemIcon>
                    <ListItemText 
                      primary={doc.originalName} 
                      primaryTypographyProps={{ color: 'text.primary', noWrap: true }}
                    />
                    <ChevronRightIcon sx={{ color: 'text.secondary' }} />
                  </ListItemButton>
                ))}
              </List>
            </Box>
          )}
        </Box>
      </Dialog>
    </>
  );
}
