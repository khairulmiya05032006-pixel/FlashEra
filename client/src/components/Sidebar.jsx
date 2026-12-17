import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  CalendarDays, 
  Video, 
  StickyNote, 
  FileText, 
  Sparkles, 
  Settings, 
  X,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import FlashEraLogo from './common/FlashEraLogo';

function FlashNavIcon({ size = 18, className = '' }) {
  const iconDim = Math.max(size, 18);
  return (
    <img
      src="/images/flash-emblem-clean.png"
      alt="Flash Assistant"
      className={`shrink-0 transition-transform duration-150 ${className}`}
      style={{
        width: iconDim,
        height: iconDim,
        objectFit: 'contain',
        display: 'inline-block',
        filter: 'drop-shadow(0 1px 1.5px rgba(146, 64, 14, 0.28))',
      }}
    />
  );
}

const navigationGroups = [
  {
    group: 'WORKSPACE',
    items: [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Tasks', path: '/tasks', icon: CheckSquare },
      { name: 'Calendar', path: '/calendar', icon: CalendarDays },
      { name: 'Meetings', path: '/meetings', icon: Video },
      { name: 'Notes', path: '/notes', icon: StickyNote },
      { name: 'Documents', path: '/documents', icon: FileText },
    ],
  },
  {
    group: 'INTELLIGENCE',
    items: [
      { name: 'Flash Assistant', path: '/chat', icon: FlashNavIcon },
    ],
  },
  {
    group: 'ACCOUNT',
    items: [
      { name: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
    if (setIsOpen) setIsOpen(false);
  };

  const isItemActive = (path) => {
    if (path === '/' || path === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    if (path.includes('?tab=')) {
      const [pathname, search] = path.split('?');
      return location.pathname === pathname && location.search === `?${search}`;
    }
    return location.pathname.startsWith(path);
  };

  const renderNavGroup = (group, isMobile = false) => (
    <div key={group.group} className="flex flex-col gap-0.5 mb-2 last:mb-0">
      <div 
        className="text-[10px] font-bold tracking-wider uppercase px-3 py-1 select-none"
        style={{ color: 'var(--sidebar-float-text-muted, #73737C)' }}
      >
        {group.group}
      </div>

      {group.items.map((item) => {
        const Icon = item.icon;
        const active = isItemActive(item.path);

        return (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => isMobile && setIsOpen && setIsOpen(false)}
            className="group relative flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[13px] font-medium transition-all duration-150 outline-none select-none hover:bg-[var(--sidebar-float-hover)]"
            style={{
              backgroundColor: active 
                ? 'var(--sidebar-float-active-bg, rgba(255, 62, 0, 0.12))' 
                : 'transparent',
              color: active 
                ? 'var(--sidebar-float-text)' 
                : 'var(--sidebar-float-text-muted)',
              fontWeight: active ? 600 : 500,
            }}
          >
            <Icon 
              size={17} 
              strokeWidth={active ? 2.3 : 1.9}
              className={`shrink-0 transition-colors duration-150 ${
                active 
                  ? 'text-[var(--sidebar-float-accent,#FF3E00)]' 
                  : 'text-[var(--sidebar-float-text-muted)] group-hover:text-[var(--sidebar-float-text)]'
              }`}
            />
            <span className={`flex-1 truncate transition-colors duration-150 ${
              active 
                ? 'text-[var(--sidebar-float-text)]' 
                : 'text-[var(--sidebar-float-text-muted)] group-hover:text-[var(--sidebar-float-text)]'
            }`}>
              {item.name}
            </span>
            
            {/* Small orange active indicator */}
            {active && (
              <span 
                className="w-1.5 h-1.5 rounded-full shrink-0" 
                style={{
                  backgroundColor: 'var(--sidebar-float-accent, #FF3E00)',
                  boxShadow: '0 0 6px rgba(255, 62, 0, 0.6)',
                }}
              />
            )}
          </NavLink>
        );
      })}
    </div>
  );

  return (
    <>
      {/* ── DESKTOP FLOATING SIDEBAR (Vertically Centered) ────────────────── */}
      <aside 
        className="floating-sidebar hidden md:flex flex-col"
        aria-label="Sidebar Navigation"
      >
        <div className="flex flex-col gap-1 w-full">
          {navigationGroups.map((group) => renderNavGroup(group, false))}
        </div>
      </aside>

      {/* ── MOBILE COLLAPSIBLE NAVIGATION DRAWER ─────────────────────────── */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[980] md:hidden transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside 
        className={`fixed inset-y-0 left-0 w-[280px] max-w-[85vw] z-[990] md:hidden flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{
          background: 'var(--sidebar-float-bg, #141416)',
          borderRight: '1px solid var(--sidebar-float-border, #333338)',
          boxShadow: 'var(--shadow-xl)',
        }}
      >
        {/* Mobile Header */}
        <div 
          className="h-[76px] flex items-center justify-between px-5 border-b shrink-0"
          style={{ borderColor: 'var(--sidebar-float-border, #333338)' }}
        >
          <div className="flex items-center gap-2.5">
            <FlashEraLogo size={28} />
            <span className="font-bold text-[16px] tracking-tight text-[var(--sidebar-float-text,#FFFFFF)]">
              FlashEra
            </span>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1.5 rounded-lg text-[var(--sidebar-float-text-muted,#A4A3AC)] hover:text-[var(--sidebar-float-text,#FFFFFF)] hover:bg-[var(--sidebar-float-hover,#232326)] transition-colors border-none bg-transparent cursor-pointer"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mobile Nav Groups */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-1">
          {navigationGroups.map((group) => renderNavGroup(group, true))}
        </div>

        {/* Mobile Logout Footer */}
        <div 
          className="p-4 border-t shrink-0"
          style={{ borderColor: 'var(--sidebar-float-border, #333338)' }}
        >
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-500/10 transition-colors border-none bg-transparent cursor-pointer"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
