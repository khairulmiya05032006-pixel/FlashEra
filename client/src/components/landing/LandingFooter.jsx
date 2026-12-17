import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Zap, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Github, 
  Twitter, 
  MessageSquare, 
  Linkedin,
  Mail,
  Check
} from 'lucide-react';
import Button from '@mui/material/Button';
import FlashEraLogo from '../common/FlashEraLogo';

export default function LandingFooter() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setTimeout(() => {
        setEmail('');
        setSubscribed(false);
      }, 4000);
    }
  };

  return (
    <footer className="relative overflow-hidden bg-[#05060A] border-t border-white/10 pt-20 pb-14 px-5 sm:px-8 md:px-12 z-10 select-none">
      
      {/* ── Thunder Artwork Atmosphere with Ambient Radial Lighting ── */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
        {/* Ambient multi-color colored glow behind thunder */}
        <div 
          className="absolute top-1/4 w-[750px] h-[550px] rounded-full opacity-35 blur-3xl pointer-events-none"
          style={{ 
            background: 'radial-gradient(circle, rgba(255, 62, 0, 0.45) 0%, rgba(59, 130, 246, 0.25) 50%, transparent 75%)' 
          }}
        />
        
        {/* Scaled Thunder SVG Artwork with Screen Blend & Gradient Mask */}
        <img 
          src="/thunderBackground.svg" 
          alt="FlashEra Thunder Background" 
          className="w-[820px] max-w-none h-auto object-contain opacity-25 mix-blend-screen scale-110 filter drop-shadow-[0_0_100px_rgba(255,62,0,0.5)] transition-opacity duration-700"
          style={{ 
            maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0.75) 60%, rgba(0,0,0,0) 85%)', 
            WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 30%, rgba(0,0,0,0.75) 60%, rgba(0,0,0,0) 85%)' 
          }}
        />

        {/* Top & Bottom Gradient Bleeds to ensure seamless edge blending */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#08090D] via-[#05060A]/80 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#05060A] to-transparent pointer-events-none" />
      </div>

      {/* ── Top Brand Watermark & Updates Strip ── */}
      <div className="relative z-10 max-w-7xl mx-auto mb-16">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-14 border-b border-white/10">
          <div>
            <div className="text-xs font-mono font-bold text-[#FF681F] uppercase tracking-widest flex items-center gap-2 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF3E00] shadow-[0_0_8px_#FF3E00]" />
              FlashEra Intelligence Ecosystem
            </div>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              Work at <span className="text-[#FF3E00] drop-shadow-[0_0_25px_rgba(255,62,0,0.5)]">Lightning Speed</span>.
            </h3>
            <p className="text-xs sm:text-sm text-[#94A3B8] max-w-md mt-1 drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
              Join thousands of creators, founders, and engineers shipping 10x faster with unified productivity.
            </p>
          </div>

          {/* Glassmorphic Newsletter Box with MUI Button */}
          <form 
            onSubmit={handleSubscribe}
            className="w-full md:w-auto flex items-center gap-2 p-1.5 rounded-2xl backdrop-blur-xl bg-white/[0.04] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_10px_30px_rgba(0,0,0,0.4)]"
          >
            <div className="flex items-center gap-2.5 px-3 py-1 flex-1 min-w-0">
              <Mail size={16} className="text-[#858A96] shrink-0" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email for product updates..."
                className="border-0 bg-transparent text-xs text-white placeholder-[#64748B] outline-none focus:outline-none focus:ring-0 w-full sm:w-60"
                style={{
                  border: 'none',
                  outline: 'none',
                  boxShadow: 'none',
                  backgroundColor: 'transparent',
                }}
              />
            </div>
            <Button
              type="submit"
              variant="contained"
              disabled={subscribed}
              sx={{
                px: 3,
                py: 1.1,
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '0.8rem',
                textTransform: 'none',
                bgcolor: subscribed ? '#22C55E' : '#FF3E00',
                color: '#FFFFFF',
                boxShadow: '0 0 20px rgba(255,62,0,0.4)',
                '&:hover': {
                  bgcolor: subscribed ? '#16A34A' : '#FF5722',
                  boxShadow: '0 0 30px rgba(255,62,0,0.6)',
                },
                transition: 'all 0.2s ease',
              }}
            >
              {subscribed ? (
                <span className="flex items-center gap-1.5">
                  <Check size={14} /> Subscribed
                </span>
              ) : (
                <span className="flex items-center gap-1.5">
                  Subscribe <ArrowRight size={14} />
                </span>
              )}
            </Button>
          </form>
        </div>
      </div>

      {/* ── Link Grid (High Contrast & Clear Readability) ── */}
      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-8 sm:gap-10 mb-14">
        
        {/* Brand column */}
        <div className="col-span-2 space-y-4">
          <div className="flex items-center">
            <FlashEraLogo variant="wordmark" size={42} />
          </div>
          <p className="text-xs text-[#CBD5E1] max-w-sm leading-relaxed drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
            One workspace. Everything moving forward. The intelligent AI workspace designed for creators, engineers, and modern teams.
          </p>

          {/* Social Community Icons */}
          <div className="flex items-center gap-2.5 pt-2">
            {[
              { label: 'GitHub', icon: Github, href: 'https://github.com' },
              { label: 'Twitter', icon: Twitter, href: 'https://twitter.com' },
              { label: 'Discord', icon: MessageSquare, href: 'https://discord.com' },
              { label: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com' },
            ].map((social) => {
              const Icon = social.icon;
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 hover:border-[#FF3E00]/50 hover:bg-[#FF3E00]/10 flex items-center justify-center text-[#94A3B8] hover:text-white transition-all shadow-sm"
                >
                  <Icon size={14} />
                </a>
              );
            })}
          </div>
        </div>

        {/* Product links */}
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-3.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            Product
          </h4>
          <ul className="space-y-2.5 text-xs text-[#CBD5E1] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            <li><a href="#features" className="hover:text-[#FF3E00] transition-colors">Tasks & Sprints</a></li>
            <li><a href="#features" className="hover:text-[#FF3E00] transition-colors">Calendar Timeline</a></li>
            <li><a href="#features" className="hover:text-[#FF3E00] transition-colors">Encrypted Meetings</a></li>
            <li><a href="#features" className="hover:text-[#FF3E00] transition-colors">Luminous Notes</a></li>
            <li><a href="#ai-assistant" className="hover:text-[#FF3E00] transition-colors">Gemini AI Assistant</a></li>
            <li><a href="#preview" className="hover:text-[#FF3E00] transition-colors">Workspace Vault</a></li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-3.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            Resources
          </h4>
          <ul className="space-y-2.5 text-xs text-[#CBD5E1] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            <li><a href="#how-it-works" className="hover:text-[#FF3E00] transition-colors">Workflow Guide</a></li>
            <li><a href="#preview" className="hover:text-[#FF3E00] transition-colors">Live Interactive Demo</a></li>
            <li><NavLink to="/login" className="hover:text-[#FF3E00] transition-colors">Sign In</NavLink></li>
            <li><NavLink to="/register" className="hover:text-[#FF3E00] transition-colors">Create Account</NavLink></li>
          </ul>
        </div>

        {/* Company & Legal */}
        <div>
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-white mb-3.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            Company
          </h4>
          <ul className="space-y-2.5 text-xs text-[#CBD5E1] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            <li><span className="cursor-pointer hover:text-[#FF3E00] transition-colors">About FlashEra</span></li>
            <li><span className="cursor-pointer hover:text-[#FF3E00] transition-colors">Security Whitepaper</span></li>
            <li><span className="cursor-pointer hover:text-[#FF3E00] transition-colors">Privacy Architecture</span></li>
            <li><span className="cursor-pointer hover:text-[#FF3E00] transition-colors">Terms of Service</span></li>
            <li><span className="cursor-pointer hover:text-[#FF3E00] transition-colors">System Status</span></li>
          </ul>
        </div>

      </div>

      {/* ── Bottom Bar ── */}
      <div className="relative z-10 max-w-7xl mx-auto pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
        <p className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
          © {new Date().getFullYear()} FlashEra Workspace Inc. All rights reserved.
        </p>
        <div className="flex items-center gap-5 text-[11px] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
          <span>Engineered with high-velocity focus</span>
          <span>•</span>
          <span className="text-[#FF3E00] font-mono font-semibold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF3E00] shadow-[0_0_6px_#FF3E00]" />
            v2.4 Production
          </span>
        </div>
      </div>
    </footer>
  );
}