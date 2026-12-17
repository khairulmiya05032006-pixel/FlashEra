import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import api from '../services/api';
import { 
  Menu as MenuMui, 
  MenuItem, 
  Divider, 
  Typography, 
  Box, 
  IconButton, 
  Dialog,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  CircularProgress,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import LogoutIcon from '@mui/icons-material/Logout';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import DescriptionIcon from '@mui/icons-material/Description';
import FolderIcon from '@mui/icons-material/Folder';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SettingsIcon from '@mui/icons-material/Settings';
import NotificationsOutlinedIcon from '@mui/icons-material/NotificationsOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import { Bell } from 'lucide-react';
import FlashEraLogo from './common/FlashEraLogo';
import NotificationPopover from './notifications/NotificationPopover';

export default function Topbar({ toggleSidebar }) {
  const { user, logout } = useAuth();
  const { unreadCount, isPopoverOpen, setIsPopoverOpen } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState(''); 
  const [results, setResults] = useState({ tasks: [], notes: [], documents: [] });
  const [loading, setLoading] = useState(false);
  const searchInputRef = useRef(null);
  const bellAnchorRef = useRef(null);

  // User Dropdown (MUI Menu state)
  const [anchorEl, setAnchorEl] = useState(null);
  const openMenu = Boolean(anchorEl);

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // Global Search Ctrl+K Shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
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
      {/* ── FULL-WIDTH HORIZONTAL NAVBAR (Covering 100% viewport width) ── */}
      <header 
        className="fixed top-0 left-0 w-full z-[950] flex items-center justify-between px-5 sm:px-8 transition-colors duration-200"
        style={{
          height: '76px',
          background: 'var(--nav-bg, #0A0A0C)',
          borderBottom: '1px solid var(--nav-border, #29292D)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          fontFamily: "'Inter', sans-serif",
        }}
      >
        {/* ── LEFT: Logo, Wordmark, Tagline ─────────────────────────────── */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          {/* Mobile Navigation Drawer Trigger */}
          <IconButton 
            onClick={toggleSidebar} 
            sx={{ 
              display: { md: 'none' },
              color: 'var(--nav-text-secondary, #A4A3AC)', 
              '&:hover': { color: 'var(--nav-text-primary, #FFFFFF)', bgcolor: 'rgba(255,255,255,0.06)' },
              p: 1,
              mr: -0.5
            }}
            aria-label="Open navigation drawer"
          >
            <MenuIcon fontSize="small" />
          </IconButton>

          {/* FlashEra Logo & Wordmark */}
          <div 
            className="flex items-center gap-2.5 cursor-pointer select-none transition-opacity hover:opacity-90"
            onClick={() => navigate('/')}
            title="FlashEra Home"
          >
            <FlashEraLogo size={32} />
            <span 
              className="font-bold text-[18px] tracking-tight leading-none"
              style={{ color: 'var(--nav-text-primary, #FFFFFF)' }}
            >
              FlashEra
            </span>
          </div>
        </div>

        {/* ── RIGHT: Navigation Links, Search, Notifications, Profile ──── */}
        <div className="flex items-center gap-2 sm:gap-4 md:gap-5 shrink-0">
          
          {/* Main Navigation Link (Workspace) */}
          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-all duration-150 ${
                  location.pathname === '/' || location.pathname.startsWith('/dashboard') || location.pathname.startsWith('/tasks') || location.pathname.startsWith('/calendar')
                    ? 'text-[var(--nav-accent,#FF3E00)] font-semibold bg-[rgba(255,62,0,0.1)]'
                    : 'text-[var(--nav-text-secondary,#A4A3AC)] hover:text-[var(--nav-text-primary,#FFFFFF)] hover:bg-[var(--color-surface-hover,rgba(255,255,255,0.05))]'
                }`
              }
            >
              Workspace
            </NavLink>
          </nav>

          {/* Quick Search Trigger */}
          <button
            onClick={() => setShowSearch(true)}
            className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-all cursor-pointer hover:border-[var(--nav-accent,#FF3E00)] hover:text-[var(--nav-text-primary,#FFFFFF)] hover:bg-[var(--color-surface-hover)]"
            style={{
              backgroundColor: 'var(--color-surface-secondary, rgba(255, 255, 255, 0.04))',
              borderColor: 'var(--nav-border, #29292D)',
              color: 'var(--nav-text-secondary, #A4A3AC)',
            }}
            title="Search workspace (Ctrl+K)"
          >
            <SearchIcon sx={{ fontSize: 16 }} />
            <span className="text-[12.5px]">Search workspace...</span>
            <span 
              className="text-[10px] px-1.5 py-0.5 rounded font-mono border"
              style={{
                backgroundColor: 'var(--color-surface, rgba(255, 255, 255, 0.08))',
                borderColor: 'var(--nav-border, #29292D)',
                color: 'var(--nav-text-muted, #73737C)',
              }}
            >
              Ctrl K
            </span>
          </button>

          {/* Mobile Search Icon */}
          <IconButton
            onClick={() => setShowSearch(true)}
            sx={{
              display: { xs: 'inline-flex', xl: 'none' },
              color: 'var(--nav-text-secondary, #A4A3AC)',
              '&:hover': { color: 'var(--nav-text-primary, #FFFFFF)', bgcolor: 'var(--color-surface-hover)' }
            }}
            aria-label="Search"
          >
            <SearchIcon fontSize="small" />
          </IconButton>

          {user ? (
            <>
              {/* Notifications Popover Bell Trigger */}
              <div style={{ position: 'relative' }} ref={bellAnchorRef}>
                <button
                  onClick={() => setIsPopoverOpen((prev) => !prev)}
                  aria-label={
                    unreadCount > 0
                      ? `Notifications, ${unreadCount} unread`
                      : 'Notifications'
                  }
                  aria-expanded={isPopoverOpen}
                  style={{
                    position: 'relative',
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isPopoverOpen
                      ? 'rgba(255, 62, 0, 0.15)'
                      : 'transparent',
                    border: 'none',
                    color: isPopoverOpen
                      ? 'var(--nav-accent, #FF3E00)'
                      : 'var(--nav-text-secondary, #A4A3AC)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    padding: 0,
                  }}
                  onMouseEnter={(e) => {
                    if (!isPopoverOpen) {
                      e.currentTarget.style.background = 'var(--color-surface-hover, rgba(255, 255, 255, 0.06))';
                      e.currentTarget.style.color = 'var(--nav-text-primary, #FFFFFF)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isPopoverOpen) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--nav-text-secondary, #A4A3AC)';
                    }
                  }}
                >
                  <Bell size={20} strokeWidth={isPopoverOpen ? 2.2 : 1.9} />
                  {unreadCount > 0 && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 4,
                        right: 4,
                        minWidth: 16,
                        height: 16,
                        padding: '0 4px',
                        borderRadius: 999,
                        background: 'var(--nav-accent, #FF3E00)',
                        color: '#FFFFFF',
                        fontSize: 10,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1,
                        boxShadow: '0 0 0 2px var(--nav-bg, #0A0A0C)',
                      }}
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notification Popover Dropdown */}
                {isPopoverOpen && (
                  <NotificationPopover
                    anchorRef={bellAnchorRef}
                    onClose={() => setIsPopoverOpen(false)}
                  />
                )}
              </div>

              {/* User Avatar & Dropdown */}
              <div style={{ position: 'relative' }}>
                <IconButton 
                  onClick={handleMenuClick} 
                  aria-label="User account menu"
                  sx={{ 
                    p: '2px',
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    border: Boolean(anchorEl) 
                      ? '1.5px solid var(--nav-accent, #FF3E00)' 
                      : '1px solid var(--nav-border, #29292D)',
                    color: Boolean(anchorEl) 
                      ? 'var(--nav-accent, #FF3E00)' 
                      : 'var(--nav-text-secondary, #A4A3AC)', 
                    background: Boolean(anchorEl) 
                      ? 'rgba(255, 62, 0, 0.12)' 
                      : 'rgba(255, 255, 255, 0.05)', 
                    '&:hover': { 
                      borderColor: 'var(--nav-accent, #FF3E00)',
                      background: 'rgba(255, 255, 255, 0.1)' 
                    },
                    overflow: 'hidden'
                  }}
                >
                  {user?.avatar ? (
                    <img 
                      src={user.avatar} 
                      alt={user?.name || "User"} 
                      style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.parentElement?.querySelector('.fe-avatar-fallback');
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <span 
                    className="fe-avatar-fallback" 
                    style={{ 
                      display: user?.avatar ? 'none' : 'flex',
                      width: '100%', 
                      height: '100%', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      background: 'linear-gradient(135deg, #FF3E00, #E85002)', 
                      color: '#FFFFFF', 
                      fontWeight: 700, 
                      fontSize: 12 
                    }}
                  >
                    {user?.name ? user.name.slice(0, 2).toUpperCase() : 'FE'}
                  </span>
                </IconButton>

                {/* Profile Dropdown Menu */}
                <MenuMui
                  anchorEl={anchorEl}
                  open={openMenu}
                  onClose={handleMenuClose}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                  PaperProps={{
                    sx: {
                      bgcolor: 'var(--sidebar-float-bg, #141416)',
                      color: 'var(--sidebar-float-text, #FFFFFF)',
                      border: '1px solid var(--sidebar-float-border, #333338)',
                      borderRadius: '14px',
                      mt: 1.5,
                      minWidth: 220,
                      boxShadow: 'var(--shadow-xl)',
                      backgroundImage: 'none',
                    }
                  }}
                >
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'var(--sidebar-float-text, #FFFFFF)', fontSize: 14 }}>
                      {user?.name || 'FlashEra User'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'var(--sidebar-float-text-muted, #73737C)', fontSize: 12 }}>
                      {user?.email || 'user@flashera.com'}
                    </Typography>
                  </Box>
                  <Divider sx={{ borderColor: 'var(--sidebar-float-border, #333338)' }} />
                  
                  <MenuItem 
                    onClick={() => { handleMenuClose(); navigate('/settings?tab=profile'); }} 
                    sx={{ 
                      fontSize: 13, 
                      gap: 1.5, 
                      py: 1, 
                      color: 'var(--sidebar-float-text, #FFFFFF)',
                      '&:hover': { bgcolor: 'var(--sidebar-float-hover, #232326)' }
                    }}
                  >
                    <PersonOutlineIcon fontSize="small" sx={{ color: 'var(--sidebar-float-text-muted, #A4A3AC)' }} /> Profile
                  </MenuItem>

                  <MenuItem 
                    onClick={() => { handleMenuClose(); navigate('/settings'); }} 
                    sx={{ 
                      fontSize: 13, 
                      gap: 1.5, 
                      py: 1, 
                      color: 'var(--sidebar-float-text, #FFFFFF)',
                      '&:hover': { bgcolor: 'var(--sidebar-float-hover, #232326)' }
                    }}
                  >
                    <SettingsIcon fontSize="small" sx={{ color: 'var(--sidebar-float-text-muted, #A4A3AC)' }} /> Settings
                  </MenuItem>

                  <MenuItem 
                    onClick={() => { handleMenuClose(); navigate('/notifications'); }} 
                    sx={{ 
                      fontSize: 13, 
                      gap: 1.5, 
                      py: 1, 
                      color: 'var(--sidebar-float-text, #FFFFFF)',
                      '&:hover': { bgcolor: 'var(--sidebar-float-hover, #232326)' }
                    }}
                  >
                    <NotificationsOutlinedIcon fontSize="small" sx={{ color: 'var(--sidebar-float-text-muted, #A4A3AC)' }} /> Notifications
                  </MenuItem>

                  <Divider sx={{ borderColor: 'var(--sidebar-float-border, #333338)' }} />
                  
                  <MenuItem 
                    onClick={handleLogout} 
                    sx={{ 
                      fontSize: 13, 
                      color: '#EF4444', 
                      gap: 1.5, 
                      py: 1,
                      '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)' }
                    }}
                  >
                    <LogoutIcon fontSize="small" sx={{ color: '#EF4444' }} /> Logout
                  </MenuItem>
                </MenuMui>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className="text-xs sm:text-sm font-medium px-3 py-1.5 transition-colors rounded-lg"
                style={{ color: 'var(--nav-text-secondary, #A4A3AC)' }}
              >
                Sign In
              </NavLink>
              <NavLink
                to="/register"
                className="text-xs sm:text-sm font-semibold text-white px-3.5 py-1.5 rounded-lg transition-all shadow-sm"
                style={{ backgroundColor: 'var(--nav-accent, #FF3E00)' }}
              >
                Get Started
              </NavLink>
            </div>
          )}
        </div>
      </header>

      {/* ── GLOBAL SEARCH DIALOG ─────────────────────────────────────── */}
      <Dialog 
        open={showSearch} 
        onClose={() => setShowSearch(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'var(--sidebar-float-bg)',
            color: 'var(--sidebar-float-text)',
            backgroundImage: 'none',
            borderRadius: '16px',
            border: '1px solid var(--sidebar-float-border)',
            mt: '12vh',
            alignSelf: 'flex-start',
            boxShadow: 'var(--shadow-xl)',
          }
        }}
      >
        <Box sx={{ p: 2, display: 'flex', alignItems: 'center', borderBottom: '1px solid var(--sidebar-float-border)' }}>
          <SearchIcon sx={{ color: 'var(--sidebar-float-text-muted)', mr: 1.5 }} />
          <input
            ref={searchInputRef}
            placeholder="Search tasks, notes, documents..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            style={{ color: 'var(--sidebar-float-text)', caretColor: 'var(--nav-accent, #FF3E00)' }}
            className="flex-1 bg-transparent border-none outline-none text-sm placeholder-[var(--sidebar-float-text-muted)]"
          />
          {loading && <CircularProgress size={18} sx={{ color: 'var(--nav-accent, #FF3E00)', mr: 1 }} />}
          <IconButton onClick={() => setShowSearch(false)} size="small" sx={{ color: 'var(--sidebar-float-text-muted)', '&:hover': { color: 'var(--sidebar-float-text)', bgcolor: 'var(--sidebar-float-hover)' } }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Box sx={{ maxHeight: '60vh', overflowY: 'auto', p: 1 }}>
          {!query.trim() ? (
            <Box sx={{ py: 6, textAlign: 'center', color: 'var(--sidebar-float-text-muted, #73737C)' }}>
              <Typography variant="body2">Type to search across your tasks, notes, and documents.</Typography>
            </Box>
          ) : results.tasks.length === 0 && results.notes.length === 0 && results.documents.length === 0 && !loading ? (
            <Box sx={{ py: 6, textAlign: 'center', color: 'var(--sidebar-float-text-muted, #73737C)' }}>
              <Typography variant="body2">No results found for "{query}".</Typography>
            </Box>
          ) : (
            <List sx={{ py: 0 }}>
              {/* Tasks Results */}
              {results.tasks.length > 0 && (
                <>
                  <Typography variant="caption" sx={{ px: 2, py: 1, display: 'block', color: 'var(--sidebar-float-text-muted, #73737C)', fontWeight: 700 }}>
                    TASKS
                  </Typography>
                  {results.tasks.map((task) => (
                    <ListItemButton 
                      key={task._id} 
                      onClick={() => closeAndNavigate('/tasks')}
                      sx={{ borderRadius: '8px', '&:hover': { bgcolor: 'var(--sidebar-float-hover, #232326)' } }}
                    >
                      <ListItemIcon sx={{ minWidth: 36, color: 'var(--nav-accent, #FF3E00)' }}>
                        <TaskAltIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText 
                        primary={task.title} 
                        secondary={task.status} 
                        primaryTypographyProps={{ fontSize: 13, color: 'var(--sidebar-float-text, #FFFFFF)' }}
                        secondaryTypographyProps={{ fontSize: 11, color: 'var(--sidebar-float-text-muted, #73737C)' }}
                      />
                      <ChevronRightIcon fontSize="small" sx={{ color: 'var(--sidebar-float-text-muted, #73737C)' }} />
                    </ListItemButton>
                  ))}
                </>
              )}

              {/* Notes Results */}
              {results.notes.length > 0 && (
                <>
                  <Typography variant="caption" sx={{ px: 2, py: 1, display: 'block', color: 'var(--sidebar-float-text-muted, #73737C)', fontWeight: 700, mt: 1 }}>
                    NOTES
                  </Typography>
                  {results.notes.map((note) => (
                    <ListItemButton 
                      key={note._id} 
                      onClick={() => closeAndNavigate('/notes')}
                      sx={{ borderRadius: '8px', '&:hover': { bgcolor: 'var(--sidebar-float-hover, #232326)' } }}
                    >
                      <ListItemIcon sx={{ minWidth: 36, color: '#38BDF8' }}>
                        <DescriptionIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText 
                        primary={note.title || 'Untitled Note'} 
                        secondary={note.content ? note.content.slice(0, 60) + '...' : ''} 
                        primaryTypographyProps={{ fontSize: 13, color: 'var(--sidebar-float-text, #FFFFFF)' }}
                        secondaryTypographyProps={{ fontSize: 11, color: 'var(--sidebar-float-text-muted, #73737C)' }}
                      />
                      <ChevronRightIcon fontSize="small" sx={{ color: 'var(--sidebar-float-text-muted, #73737C)' }} />
                    </ListItemButton>
                  ))}
                </>
              )}

              {/* Documents Results */}
              {results.documents.length > 0 && (
                <>
                  <Typography variant="caption" sx={{ px: 2, py: 1, display: 'block', color: 'var(--sidebar-float-text-muted, #73737C)', fontWeight: 700, mt: 1 }}>
                    DOCUMENTS
                  </Typography>
                  {results.documents.map((doc) => (
                    <ListItemButton 
                      key={doc._id} 
                      onClick={() => closeAndNavigate('/documents')}
                      sx={{ borderRadius: '8px', '&:hover': { bgcolor: 'var(--sidebar-float-hover, #232326)' } }}
                    >
                      <ListItemIcon sx={{ minWidth: 36, color: '#F59E0B' }}>
                        <FolderIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText 
                        primary={doc.originalName || doc.title} 
                        secondary={doc.fileType} 
                        primaryTypographyProps={{ fontSize: 13, color: 'var(--sidebar-float-text, #FFFFFF)' }}
                        secondaryTypographyProps={{ fontSize: 11, color: 'var(--sidebar-float-text-muted, #73737C)' }}
                      />
                      <ChevronRightIcon fontSize="small" sx={{ color: 'var(--sidebar-float-text-muted, #73737C)' }} />
                    </ListItemButton>
                  ))}
                </>
              )}
            </List>
          )}
        </Box>
      </Dialog>
    </>
  );
}
