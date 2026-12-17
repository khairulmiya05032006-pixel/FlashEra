import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const isChat = location.pathname.startsWith('/chat');

  return (
    <div 
      className={`min-h-screen relative ${isChat ? 'h-screen overflow-hidden' : ''}`}
      style={{
        background: 'var(--color-bg)',
        color: 'var(--color-text-primary)',
        transition: 'background-color 200ms ease'
      }}
    >
      {/* 1. Full-width fixed horizontal navbar */}
      <Topbar toggleSidebar={() => setIsSidebarOpen(true)} />

      {/* 2. Vertically centered floating sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen}
      />

      {/* 3. Main content positioning with breathing room */}
      <main 
        className="main-content"
        style={isChat ? { height: '100vh', paddingBottom: 20, overflow: 'hidden' } : undefined}
      >
        <div className={`w-full ${isChat ? 'h-[calc(100vh-120px)] max-h-[calc(100vh-120px)]' : 'pb-12'}`}>
          {children || <Outlet />}
        </div>
      </main>
    </div>
  );
}
