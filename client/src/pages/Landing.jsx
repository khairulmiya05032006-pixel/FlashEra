import React, { useState, useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { Button } from '@mui/material';

import LandingNavbar from '../components/landing/LandingNavbar';
import ProductWorkspaceSection from '../components/landing/ProductWorkspaceSection';
import ProductCapabilityStrip from '../components/landing/ProductCapabilityStrip';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import AiAssistantSection from '../components/landing/AiAssistantSection';
import LandingFooter from '../components/landing/LandingFooter';

const ORBIT_VIEWBOX_W = 480;
const ORBIT_VIEWBOX_H = 380;
const ORBIT_CX = 240;
const ORBIT_CY = 190;
const ORBIT_OUTER_RX = 206;
const ORBIT_OUTER_RY = 118;
const ORBIT_MID_RX = 148;
const ORBIT_MID_RY = 72;
const ORBIT_GOLD_RX = 102;
const ORBIT_GOLD_RY = 46;
const ORBIT_TILT_RAD = (-15 * Math.PI) / 180;
const ORBIT_COS_TILT = Math.cos(ORBIT_TILT_RAD);
const ORBIT_SIN_TILT = Math.sin(ORBIT_TILT_RAD);

const ORBIT_NODES = [
  { id: 'tasks', label: 'Tasks', href: '#preview', dotColor: '#F45B2A', hoverBorder: '#F45B2A', rx: ORBIT_OUTER_RX, ry: ORBIT_OUTER_RY, baseAngleDeg: 238 },
  { id: 'notes', label: 'Notes', href: '#preview', dotColor: '#F45B2A', hoverBorder: '#F45B2A', rx: ORBIT_OUTER_RX, ry: ORBIT_OUTER_RY, baseAngleDeg: 332 },
  { id: 'ai-chat', label: 'AI Chat', href: '#ai-assistant', dotColor: '#D9A434', hoverBorder: '#D9A434', rx: ORBIT_OUTER_RX, ry: ORBIT_OUTER_RY, baseAngleDeg: 58 },
  { id: 'calendar', label: 'Calendar', href: '#preview', dotColor: '#F45B2A', hoverBorder: '#F45B2A', rx: ORBIT_OUTER_RX, ry: ORBIT_OUTER_RY, baseAngleDeg: 152 },
  { id: 'documents', label: 'Documents', href: '#preview', dotColor: '#F45B2A', hoverBorder: '#F45B2A', rx: ORBIT_MID_RX, ry: ORBIT_MID_RY, baseAngleDeg: 195 },
  { id: 'meetings', label: 'Meetings', href: '#preview', dotColor: '#D9A434', hoverBorder: '#D9A434', rx: ORBIT_MID_RX, ry: ORBIT_MID_RY, baseAngleDeg: 15 },
];

function projectEllipsePoint(rx, ry, theta) {
  const lx = rx * Math.cos(theta);
  const ly = ry * Math.sin(theta);
  return {
    x: ORBIT_CX + lx * ORBIT_COS_TILT - ly * ORBIT_SIN_TILT,
    y: ORBIT_CY + lx * ORBIT_SIN_TILT + ly * ORBIT_COS_TILT,
  };
}

function easeSmoothstep(t) {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

function getThunderFlashIntensity(elapsedSec) {
  const cycle = elapsedSec % 7.5;
  if (cycle < 0.45) {
    return 0.85 * easeSmoothstep(cycle / 0.45);
  }
  if (cycle < 0.75) {
    return 0.85 - 0.43 * easeSmoothstep((cycle - 0.45) / 0.30);
  }
  if (cycle < 1.20) {
    return 0.42 + 0.58 * easeSmoothstep((cycle - 0.75) / 0.45);
  }
  if (cycle < 2.85) {
    const t = (cycle - 1.20) / 1.65;
    return Math.pow(1 - easeSmoothstep(t), 1.6);
  }
  return 0;
}

function HeroOrbitalHub() {
  const nodeRefs = useRef([]);
  const coralDotRef = useRef(null);
  const goldDotRef = useRef(null);
  const auraRef = useRef(null);
  const boltCoreRef = useRef(null);
  const boltSparksRef = useRef(null);
  const pausedRef = useRef(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let angleOffsetRad = 0;
    let coralOffsetRad = 0;
    let goldOffsetRad = 0;
    let elapsedSec = 1.05; // start near smooth peak surge for gentle fade-out
    let lastTime = performance.now();
    let rafId;

    const ORBIT_PERIOD_SEC = 42;
    const TWO_PI = 2 * Math.PI;
    const baseOmega = TWO_PI / ORBIT_PERIOD_SEC;

    const applyFrame = (offsetRad, coralRad, goldRad, flash) => {
      ORBIT_NODES.forEach((node, idx) => {
        const el = nodeRefs.current[idx];
        if (!el) return;
        const theta = (node.baseAngleDeg * Math.PI) / 180 + offsetRad;
        const { x, y } = projectEllipsePoint(node.rx, node.ry, theta);
        const depth = Math.sin(theta); // -1 (back/top) -> +1 (front/bottom)
        const scale = 0.90 + ((depth + 1) * 0.5) * 0.13;
        const opacity = 0.78 + ((depth + 1) * 0.5) * 0.22;

        el.style.left = `${(x / ORBIT_VIEWBOX_W) * 100}%`;
        el.style.top = `${(y / ORBIT_VIEWBOX_H) * 100}%`;
        el.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = depth >= 0 ? '25' : '15';
      });

      if (coralDotRef.current) {
        const midDotTheta = (105 * Math.PI) / 180 + coralRad;
        const { x, y } = projectEllipsePoint(ORBIT_MID_RX, ORBIT_MID_RY, midDotTheta);
        coralDotRef.current.setAttribute('cx', x.toFixed(2));
        coralDotRef.current.setAttribute('cy', y.toFixed(2));
      }

      if (goldDotRef.current) {
        const dotTheta = (-38 * Math.PI) / 180 + goldRad;
        const { x, y } = projectEllipsePoint(ORBIT_GOLD_RX, ORBIT_GOLD_RY, dotTheta);
        goldDotRef.current.setAttribute('cx', x.toFixed(2));
        goldDotRef.current.setAttribute('cy', y.toFixed(2));
      }

      if (auraRef.current) {
        auraRef.current.setAttribute('opacity', (0.45 + flash * 0.55).toFixed(3));
      }
      if (boltCoreRef.current) {
        boltCoreRef.current.setAttribute('fill-opacity', (0.30 + flash * 0.65).toFixed(3));
      }
      if (boltSparksRef.current) {
        boltSparksRef.current.setAttribute('opacity', (0.14 + flash * 0.86).toFixed(3));
      }
    };

    applyFrame(0, 0, 0, 0.45);
    if (prefersReduced) return undefined;

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsedSec += dt;
      if (!pausedRef.current) {
        angleOffsetRad = (angleOffsetRad + dt * baseOmega) % TWO_PI;
        coralOffsetRad = (coralOffsetRad + dt * baseOmega * 1.15) % TWO_PI;
        goldOffsetRad = (goldOffsetRad + dt * baseOmega * 1.35) % TWO_PI;
      }
      const flash = getThunderFlashIntensity(elapsedSec);
      applyFrame(angleOffsetRad, coralOffsetRad, goldOffsetRad, flash);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className="lg:col-span-5 relative flex items-center justify-center min-h-[340px] sm:min-h-[410px] select-none"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; }}
    >
      <div data-orbit-hub="true" className="relative w-full max-w-[500px] aspect-[480/380]">
        <svg
          viewBox="0 0 480 380"
          className="relative z-[5] w-full h-full pointer-events-none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="hero-thunder-aura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FACC15" stopOpacity="0.32" />
              <stop offset="42%" stopColor="#F45B2A" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hero-bolt-shell" x1="25%" y1="0%" x2="75%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="48%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#F45B2A" />
            </linearGradient>
            <linearGradient id="hero-bolt-core" x1="25%" y1="0%" x2="75%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
            <linearGradient id="hero-bolt-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="55%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
            <filter id="hero-thunder-glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Outer elliptical orbit (Tasks, Notes, Calendar, AI Chat) */}
          <ellipse
            cx="240"
            cy="190"
            rx="206"
            ry="118"
            transform="rotate(-15 240 190)"
            stroke="#DDD6CA"
            strokeWidth="1.2"
          />

          {/* Middle collaboration & docs orbit (Documents, Meetings) */}
          <ellipse
            cx="240"
            cy="190"
            rx="148"
            ry="72"
            transform="rotate(-15 240 190)"
            stroke="#F45B2A"
            strokeWidth="1.15"
            strokeOpacity="0.5"
          />
          <circle ref={coralDotRef} cx="212" cy="258" r="3.4" fill="#F45B2A" />

          {/* Inner golden orbital ring */}
          <ellipse
            cx="240"
            cy="190"
            rx="102"
            ry="46"
            transform="rotate(-15 240 190)"
            stroke="#D9A434"
            strokeWidth="1.1"
            strokeOpacity="0.65"
          />
          <circle ref={goldDotRef} cx="322" cy="150" r="3.8" fill="#D9A434" />

          {/* Central thunder aura & sleek electric lightning bolt emblem */}
          <circle
            ref={auraRef}
            cx="240"
            cy="190"
            r="122"
            fill="url(#hero-thunder-aura)"
            opacity="0.7"
          />
          <g filter="url(#hero-thunder-glow)">
            <path
              d="M261 84 L179 196 H233 L209 296 L301 174 H245 L261 84 Z"
              fill="url(#hero-bolt-shell)"
              stroke="url(#hero-bolt-stroke)"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              ref={boltCoreRef}
              d="M254 106 L197 188 H238 L220 272 L283 182 H241 L254 106 Z"
              fill="url(#hero-bolt-core)"
              fillOpacity="0.62"
            />
          </g>

          {/* Vertex-anchored electric thunder arcs */}
          <g ref={boltSparksRef} opacity="0.45" strokeLinecap="round" strokeLinejoin="round">
            <path d="M179 196 L160 189 L167 176 L151 170" stroke="#F59E0B" strokeWidth="1.4" />
            <path d="M301 174 L320 180 L313 194 L329 201" stroke="#F45B2A" strokeWidth="1.4" />
            <path d="M261 84 L274 71 L269 60" stroke="#D97706" strokeWidth="1.25" />
            <path d="M209 296 L198 310 L205 320" stroke="#F45B2A" strokeWidth="1.25" />
          </g>
        </svg>

        {ORBIT_NODES.map((node, idx) => (
          <a
            key={node.id}
            ref={(el) => { nodeRefs.current[idx] = el; }}
            href={node.href}
            data-orbit-node={node.id}
            className="absolute flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white text-[11px] sm:text-sm font-semibold text-[#11141B] transition-colors whitespace-nowrap"
            style={{
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              willChange: 'left, top, transform, opacity',
              border: '1px solid #E4DDD1',
              boxShadow: '0 6px 20px rgba(17, 20, 27, 0.06)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = node.hoverBorder; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#E4DDD1'; }}
          >
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: node.dotColor }} />
            <span>{node.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Landing() {
  const [pageScroll, setPageScroll] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleWindowScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0) {
        const p = Math.min(100, Math.max(0, (window.scrollY / total) * 100));
        setPageScroll(p);
      }
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    handleWindowScroll();

    return () => window.removeEventListener('scroll', handleWindowScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flashera-landing min-h-screen bg-white text-[#11141B] selection:bg-[#F45B2A]/20 selection:text-[#11141B] font-['Inter',sans-serif] overflow-x-clip relative">
      
      {/* ── Fixed Top Scroll Progress Bar ──────────────────────────────────── */}
      <div 
        className="fixed top-0 left-0 h-[2.5px] bg-[#F45B2A] z-50 transition-all duration-75"
        style={{ width: `${pageScroll}%` }}
      />

      {/* ── Fixed Full-Width Modern Navbar ─────────────────────────────────── */}
      <LandingNavbar />

      {/* ── Subtle Light Paper Texture Layer ─────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div 
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #11141B 1px, transparent 0)',
            backgroundSize: '36px 36px',
          }}
        />
      </div>

      <main className="relative z-10">
        
        {/* ═════════════════════════════════════════════════════════════════════
            1. HERO SECTION (Light Editorial Workspace Design & Palette)
           ═════════════════════════════════════════════════════════════════════ */}
        <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 px-5 sm:px-8 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Column: Hero Copy & Actions */}
            <div className="lg:col-span-7 text-left">
              <div className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#5C6470] uppercase mb-5">
                <span className="w-6 h-[2px] bg-[#F45B2A]" />
                <span>YOUR PERSONAL WORKSPACE</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-[62px] font-extrabold tracking-tight leading-[1.06] text-[#11141B]">
                A clearer space for the{' '}
                <span className="text-[#F45B2A]">work that matters.</span>
              </h1>

              <p className="mt-6 text-base sm:text-lg text-[#5C6470] max-w-xl leading-relaxed">
                Tasks, notes, calendar, meetings, documents and AI assistance — together in one focused personal workspace.
              </p>

              {/* Action CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <NavLink to="/register">
                  <Button
                    variant="contained"
                    sx={{
                      px: 3.75,
                      py: 1.5,
                      borderRadius: '10px',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      textTransform: 'none',
                      bgcolor: '#F45B2A',
                      color: '#FFFFFF',
                      boxShadow: 'none',
                      '&:hover': {
                        bgcolor: '#E04D1F',
                        boxShadow: 'none',
                        transform: 'translateY(-1px)',
                      },
                      transition: 'all 0.2s ease',
                    }}
                  >
                    Explore FlashEra
                  </Button>
                </NavLink>

                <a
                  href="#how-it-works"
                  className="text-sm sm:text-base font-medium text-[#11141B] underline underline-offset-4 decoration-[#D4CCC0] hover:text-[#F45B2A] hover:decoration-[#F45B2A] transition-colors"
                >
                  See how it works
                </a>
              </div>
            </div>

            {/* Right Column: Animated Elliptical Orbital Hub */}
            <HeroOrbitalHub />
          </div>
        </section>

        {/* ═════════════════════════════════════════════════════════════════════
            1B. PRODUCT WORKSPACE GRID (Warm Cream Band)
           ═════════════════════════════════════════════════════════════════════ */}
        <ProductWorkspaceSection />

        {/* ═════════════════════════════════════════════════════════════════════
            2. PRODUCT CAPABILITY STRIP (Authentic capabilities, no fake logos)
           ═════════════════════════════════════════════════════════════════════ */}
        <ProductCapabilityStrip />

        {/* ═════════════════════════════════════════════════════════════════════
            3. HOW IT WORKS / 3-STEP WORKFLOW
           ═════════════════════════════════════════════════════════════════════ */}
        <HowItWorksSection />

        {/* ═════════════════════════════════════════════════════════════════════
            6. AI ASSISTANT SHOWCASE (Interactive Gemini Prompt Tester)
           ═════════════════════════════════════════════════════════════════════ */}
        <AiAssistantSection />

      </main>

      {/* ── Floating Quick Scroll Indicator / Back to Top ──────────────────── */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          aria-label="Scroll back to top"
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2 px-3 py-2 rounded-xl bg-white/95 text-[#11141B] text-xs font-mono backdrop-blur-md hover:text-[#F45B2A] transition-all cursor-pointer"
          style={{
            border: '1px solid #E2DBD0',
            boxShadow: '0 8px 24px rgba(17, 20, 27, 0.10)',
          }}
        >
          <ArrowUp size={14} className="text-[#F45B2A]" />
          <span>{Math.round(pageScroll)}%</span>
        </button>
      )}

      {/* ═════════════════════════════════════════════════════════════════════
          9. LANDING FOOTER
         ═════════════════════════════════════════════════════════════════════ */}
      <LandingFooter />

    </div>
  );
}
