import React from 'react';
import { NavLink } from 'react-router-dom';
import { List, ListItem, ListItemButton, ListItemIcon, ListItemText, Box, Typography, Divider } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import DescriptionIcon from '@mui/icons-material/Description';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import VideocamIcon from '@mui/icons-material/Videocam';
import FolderIcon from '@mui/icons-material/Folder';
import SettingsIcon from '@mui/icons-material/Settings';
import ChatIcon from '@mui/icons-material/Chat';
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';

const navItems = [
  { name: 'Dashboard', path: '/', icon: DashboardIcon },
  { name: 'Tasks', path: '/tasks', icon: TaskAltIcon },
  { name: 'Notes', path: '/notes', icon: DescriptionIcon },
  { name: 'Calendar', path: '/calendar', icon: CalendarMonthIcon },
  { name: 'Meetings', path: '/meetings', icon: VideocamIcon },
  { name: 'Documents', path: '/documents', icon: FolderIcon },
  { name: 'AI Chat', path: '/chat', icon: ChatIcon },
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
        fixed top-0 left-0 h-full bg-[#16222F] border-r border-[#26313D] text-gray-300 w-64 z-30 transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 flex flex-col
      `}>
        <Box sx={{ display: 'flex', alignItems: 'center', height: 64, px: 3, borderBottom: '1px solid #26313D' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: '#F3CA20' }}>
            <Box sx={{ width: 32, height: 32, borderRadius: 1, bgcolor: '#F3CA20', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#16222F' }}>
              <ElectricBoltIcon fontSize="small" />
            </Box>
            <Typography variant="h6" fontWeight="bold">FlashEra</Typography>
          </Box>
        </Box>

        <List sx={{ px: 2, py: 2, flex: 1 }}>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {({ isActive }) => (
                <ListItem disablePadding sx={{ mb: 1 }}>
                  <ListItemButton
                    sx={{
                      borderRadius: '8px',
                      bgcolor: isActive ? 'rgba(243, 202, 32, 0.1)' : 'transparent',
                      color: isActive ? '#F3CA20' : 'text.secondary',
                      '&:hover': {
                        bgcolor: isActive ? 'rgba(243, 202, 32, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                        color: isActive ? '#F3CA20' : 'text.primary',
                      }
                    }}
                  >
                    <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                      <item.icon fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={item.name} 
                      primaryTypographyProps={{ fontWeight: isActive ? 600 : 500, fontSize: '15px' }}
                    />
                  </ListItemButton>
                </ListItem>
              )}
            </NavLink>
          ))}
        </List>

        <Box sx={{ p: 2, borderTop: '1px solid #26313D' }}>
          <NavLink
            to="/settings"
            onClick={() => setIsOpen(false)}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            {({ isActive }) => (
              <ListItemButton
                sx={{
                  borderRadius: '8px',
                  color: 'text.secondary',
                  '&:hover': {
                    bgcolor: 'rgba(255, 255, 255, 0.05)',
                    color: 'text.primary',
                  }
                }}
              >
                <ListItemIcon sx={{ color: 'inherit', minWidth: 40 }}>
                  <SettingsIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Settings" primaryTypographyProps={{ fontWeight: 500, fontSize: '15px' }} />
              </ListItemButton>
            )}
          </NavLink>
        </Box>
      </aside>
    </>
  );
}

