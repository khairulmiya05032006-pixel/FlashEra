import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, FileText, Calendar, Video, Folder, Settings } from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Tasks', path: '/tasks', icon: CheckSquare },
  { name: 'Notes', path: '/notes', icon: FileText },
  { name: 'Calendar', path: '/calendar', icon: Calendar },
  { name: 'Meetings', path: '/meetings', icon: Video },
  { name: 'Documents', path: '/documents', icon: Folder },
];

export default function Sidebar({ isOpen, setIsOpen }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full bg-gray-900 border-r border-gray-800 text-gray-300 w-64 z-30 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0
      `}>
        <div className="flex items-center h-16 px-6 border-b border-gray-800">
          <div className="flex items-center gap-2 text-xl font-bold text-brand-accent">
            <span className="w-8 h-8 rounded bg-brand-accent flex items-center justify-center text-gray-900">
              <ZapIcon />
            </span>
            FlashEra
          </div>
        </div>

        <nav aria-label="Main Navigation" className="p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              aria-label={`Navigate to ${item.name}`}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2 rounded-lg transition-colors
                ${isActive 
                  ? 'bg-gray-800 text-brand-accent' 
                  : 'hover:bg-gray-800/50 hover:text-white'
                }
              `}
            >
              <item.icon className="w-5 h-5" aria-hidden="true" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-800">
          <NavLink
            to="/settings"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-lg transition-colors hover:bg-gray-800/50 hover:text-white"
          >
            <Settings className="w-5 h-5" />
            Settings
          </NavLink>
        </div>
      </aside>
    </>
  );
}

// Simple internal icon so we don't import more than needed
function ZapIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
    </svg>
  );
}
