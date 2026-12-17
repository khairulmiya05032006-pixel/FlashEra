import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Button, 
  IconButton, 
  Drawer, 
  List, 
  ListItem, 
  ListItemButton, 
  ListItemText 
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useAuth } from '../../context/AuthContext';
import FlashEraLogo from '../common/FlashEraLogo';

export default function LandingNavbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);

      // Track active section for highlight
      const sections = ['preview', 'how-it-works', 'ai-assistant'];
      const scrollPos = window.scrollY + 100;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPos >= top && scrollPos < top + height) {
            setActiveSection(sectionId);
            return;
          }
        }
      }
      if (window.scrollY < 300) {
        setActiveSection('');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '#preview', id: 'preview' },
    { name: 'How It Works', href: '#how-it-works', id: 'how-it-works' },
    { name: 'AI Assistant', href: '#ai-assistant', id: 'ai-assistant' },
  ];

  const handleScrollTo = (e, href) => {
    e.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header 
      className="fixed top-0 left-0 w-full z-[1000] transition-all duration-200"
      style={{
        height: '72px',
        backgroundColor: isScrolled ? 'rgba(255, 255, 255, 0.96)' : 'rgba(255, 255, 255, 0.90)',
        borderBottom: '1px solid #EAE3D8',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-full flex items-center justify-between">
        
        {/* Left: Brand (Bare FlashEra golden emblem) */}
        <div 
          onClick={() => navigate('/')} 
          className="flex items-center gap-2.5 cursor-pointer select-none group"
        >
          <FlashEraLogo size={30} variant="bare" />
          <span className="font-bold text-[19px] tracking-tight text-[#11141B] group-hover:text-[#F45B2A] transition-colors">
            FlashEra
          </span>
        </div>

        {/* Center: Clean unboxed nav links */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleScrollTo(e, link.href)}
                className={`text-sm font-medium transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'text-[#F45B2A]'
                    : 'text-[#5C6470] hover:text-[#11141B]'
                }`}
              >
                {link.name}
              </a>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <Button
              variant="contained"
              onClick={() => navigate('/dashboard')}
              endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
              sx={{
                bgcolor: '#F45B2A',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.825rem',
                textTransform: 'none',
                borderRadius: '10px',
                px: 2.5,
                py: 0.85,
                boxShadow: 'none',
                '&:hover': {
                  bgcolor: '#E04D1F',
                  boxShadow: 'none',
                }
              }}
            >
              Open Workspace
            </Button>
          ) : (
            <>
              <Button
                onClick={() => navigate('/login')}
                sx={{
                  color: '#4B5563',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  textTransform: 'none',
                  px: 2,
                  '&:hover': { color: '#11141B', bgcolor: 'rgba(17, 20, 27, 0.05)' }
                }}
              >
                Sign In
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/register')}
                sx={{
                  bgcolor: '#F45B2A',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  textTransform: 'none',
                  borderRadius: '10px',
                  px: 2.75,
                  py: 0.9,
                  boxShadow: 'none',
                  '&:hover': {
                    bgcolor: '#E04D1F',
                    boxShadow: 'none',
                  }
                }}
              >
                Get Started
              </Button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Trigger */}
        <div className="md:hidden">
          <IconButton
            onClick={() => setMobileOpen(true)}
            sx={{ color: '#11141B', p: 1 }}
            aria-label="Open menu"
          >
            <MenuIcon />
          </IconButton>
        </div>
      </div>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{
          sx: {
            width: '80%',
            maxWidth: 320,
            bgcolor: '#FFFFFF',
            color: '#11141B',
            borderLeft: '1px solid #EAE3D8',
            p: 3,
          }
        }}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D8] mb-4">
          <div className="flex items-center gap-2">
            <FlashEraLogo size={24} variant="bare" />
            <span className="font-bold text-base text-[#11141B]">FlashEra</span>
          </div>
          <IconButton onClick={() => setMobileOpen(false)} sx={{ color: '#5C6470' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </div>

        <List sx={{ p: 0 }}>
          {navLinks.map((link) => (
            <ListItem key={link.name} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                onClick={(e) => handleScrollTo(e, link.href)}
                sx={{
                  borderRadius: 2,
                  py: 1.25,
                  color: '#11141B',
                  '&:hover': { bgcolor: '#F4F1EA', color: '#F45B2A' }
                }}
              >
                <ListItemText 
                  primary={link.name} 
                  primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: 600 }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>

        <div className="mt-8 pt-6 border-t border-[#EAE3D8] flex flex-col gap-3">
          {user ? (
            <Button
              variant="contained"
              fullWidth
              onClick={() => { setMobileOpen(false); navigate('/dashboard'); }}
              sx={{ bgcolor: '#F45B2A', color: '#FFFFFF', fontWeight: 700, '&:hover': { bgcolor: '#E04D1F' }, py: 1.2 }}
            >
              Open Workspace
            </Button>
          ) : (
            <>
              <Button
                variant="outlined"
                fullWidth
                onClick={() => { setMobileOpen(false); navigate('/login'); }}
                sx={{ color: '#11141B', borderColor: '#DDD6CA', py: 1.2, textTransform: 'none', fontWeight: 600 }}
              >
                Sign In
              </Button>
              <Button
                variant="contained"
                fullWidth
                onClick={() => { setMobileOpen(false); navigate('/register'); }}
                sx={{ bgcolor: '#F45B2A', color: '#FFFFFF', '&:hover': { bgcolor: '#E04D1F' }, py: 1.2, textTransform: 'none', fontWeight: 700 }}
              >
                Get Started
              </Button>
            </>
          )}
        </div>
      </Drawer>
    </header>
  );
}
