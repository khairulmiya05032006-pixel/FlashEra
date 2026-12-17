import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink,
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Video,
  StickyNote,
  FileText,
  Pause,
  Play,
  Zap,
  Sun,
  X,
  Layers,
  Globe,
  Code
} from 'lucide-react';

// ── 6 Real FlashEra Modules with Curated Aesthetics & Light Mode Previews ───
const FEATURE_PANELS = [
  {
    id: 'dashboard',
    index: '01',
    tabName: 'Dashboard',
    category: 'CENTRAL COMMAND',
    kineticWord: 'Orchestrate',
    title: 'Workspace Dashboard',
    tagline: 'Orchestrate your flow.',
    description: "Real-time priorities, scheduled meetings, quick capture tools, and AI insights unified in one view.",
    image: '/images/previews/preview-dashboard.png',
    route: '/dashboard',
    accent: '#FF3E00',
    accentGlow: 'rgba(255, 62, 0, 0.50)',
    icon: LayoutDashboard,
    techStack: 'React, Redux, Gemini AI, Tailwind',
    badges: ['Priorities', 'Meetings', 'Live Insights']
  },
  {
    id: 'tasks',
    index: '02',
    tabName: 'Tasks',
    category: 'HIGH VELOCITY',
    kineticWord: 'Execute',
    title: 'Task & Sprint Engine',
    tagline: 'Execute with precision.',
    description: "Priority matrices, sprint organization, due dates, and instant status tracking to move work forward.",
    image: '/images/previews/preview-tasks.png',
    route: '/tasks',
    accent: '#22C55E',
    accentGlow: 'rgba(34, 197, 94, 0.50)',
    icon: CheckSquare,
    techStack: 'Kanban, Priority Matrix, Due Dates',
    badges: ['Priority Matrix', 'Due Dates', 'Filtering']
  },
  {
    id: 'calendar',
    index: '03',
    tabName: 'Calendar',
    category: 'TIME ARCHITECTURE',
    kineticWord: 'Schedule',
    title: 'Calendar & Timeline',
    tagline: 'Master your schedule.',
    description: "Seamlessly synchronize scheduled video rooms, deadlines, sprint milestones, and personal events.",
    image: '/images/previews/preview-calendar.png',
    route: '/calendar',
    accent: '#FFC247',
    accentGlow: 'rgba(255, 194, 71, 0.50)',
    icon: Calendar,
    techStack: 'Time Blocking, Schedule Sync, WebRTC',
    badges: ['Schedule Sync', 'Time Blocking', 'Events']
  },
  {
    id: 'meetings',
    index: '04',
    tabName: 'Meetings',
    category: 'ZERO LATENCY',
    kineticWord: 'Collaborate',
    title: 'Encrypted Video Calls',
    tagline: 'Collaborate face-to-face.',
    description: "Peer-to-peer WebRTC video rooms, instant join codes, low-latency screen sharing, and AI action items.",
    image: '/images/previews/preview-meetings.png',
    route: '/meetings',
    accent: '#FF5722',
    accentGlow: 'rgba(255, 87, 34, 0.50)',
    icon: Video,
    techStack: 'WebRTC Mesh, STUN/TURN, Screen Share',
    badges: ['WebRTC Mesh', 'Screen Share', 'AI Minutes']
  },
  {
    id: 'notes',
    index: '05',
    tabName: 'Notes',
    category: 'LUMINOUS CANVAS',
    kineticWord: 'Remember',
    title: 'Glassmorphic Notes',
    tagline: 'Capture luminous thoughts.',
    description: "8 curated luminous glass palettes, rich text formatting, quick pin, and Gemini AI auto-summaries.",
    image: '/images/previews/preview-notes.png',
    route: '/notes',
    accent: '#EC4899',
    accentGlow: 'rgba(236, 72, 153, 0.50)',
    icon: StickyNote,
    techStack: '8 Luminous Palettes, Markdown, AI Summary',
    badges: ['8 Curated Themes', 'Markdown', 'AI Summarize']
  },
  {
    id: 'documents',
    index: '06',
    tabName: 'Documents',
    category: 'INTELLIGENT VAULT',
    kineticWord: 'Synthesize',
    title: 'Documents & AI Assistant',
    tagline: 'Harness intelligent context.',
    description: "Secure document repository supporting PDFs, markdown, code, and direct conversational AI interrogation.",
    image: '/images/previews/preview-documents.png',
    route: '/documents',
    accent: '#A78BFA',
    accentGlow: 'rgba(167, 139, 250, 0.50)',
    icon: FileText,
    techStack: 'AI RAG Retrieval, PDF Parsing, Gemini Agent',
    badges: ['AI Retrieval', 'PDF & Markdown', 'Gemini Agent']
  }
];

// ── MASTER 3D ROLLING GALLERY COMPONENT ─────────────────────────────────────

export default function Rolling3DGallery() {
  const containerRef = useRef(null);
  const stageRef = useRef(null);

  // ── Rotation & Physics State ────────────────────────────────────────────────
  const [rotationAngle, setRotationAngle] = useState(0);
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredCardId, setHoveredCardId] = useState(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // ── Card Zoom & Selected State (User Request) ──────────────────────────────
  const [selectedCardIndex, setSelectedCardIndex] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);

  // ── Physics Refs ────────────────────────────────────────────────────────────
  const isDraggingRef = useRef(false);
  const hasMovedRef = useRef(false);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const lastXRef = useRef(0);
  const dragVelocityRef = useRef(0);
  const momentumVelocityRef = useRef(0);
  const currentAngleRef = useRef(0);
  const angularVelocityRef = useRef(8.5); // Initial cruising speed (deg/sec)
  const seekTargetRef = useRef(null); // { targetAngle: number, active: boolean }
  const isZoomedRef = useRef(false);
  const isHoveredRef = useRef(false);
  const animFrameRef = useRef(null);
  const lastTimeRef = useRef(performance.now());

  // Check viewport and accessibility
  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    const handleMotionChange = (e) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('resize', checkViewport);
      mediaQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  // Synchronize state to refs for high-frequency animation loop
  useEffect(() => {
    isZoomedRef.current = isZoomed;
  }, [isZoomed]);

  useEffect(() => {
    isHoveredRef.current = isHovered;
  }, [isHovered]);

  // Determine front card using signed relative angle in [-180, 180]
  const calculateFrontCard = useCallback((angle) => {
    const total = FEATURE_PANELS.length;
    const step = 360 / total;

    let minDiff = Infinity;
    let closestIndex = 0;

    for (let i = 0; i < total; i++) {
      let relAngle = ((i * step - angle) % 360 + 540) % 360 - 180;
      let diff = Math.abs(relAngle);
      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = i;
      }
    }
    return closestIndex;
  }, []);

  // Continuous Rolling Animation Loop with Advanced Physics (Spring Lerp, Momentum & Zoom Freeze)
  useEffect(() => {
    if (prefersReducedMotion) return;

    const loop = (now) => {
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = now;

      // 1. If actively dragging: angular movement is driven directly by pointer events
      if (isDraggingRef.current) {
        // preserve loop
      } 
      // 2. Seeking smoothly to a specific target card (on click or navigation arrows)
      else if (seekTargetRef.current && seekTargetRef.current.active) {
        const diff = ((seekTargetRef.current.targetAngle - currentAngleRef.current) % 360 + 540) % 360 - 180;
        
        if (Math.abs(diff) < 0.06) {
          currentAngleRef.current = seekTargetRef.current.targetAngle;
          seekTargetRef.current.active = false;
          angularVelocityRef.current = 0;
        } else {
          // Silky-smooth responsive spring lerp (never jarring)
          currentAngleRef.current += diff * (1 - Math.exp(-8.5 * dt));
        }
        
        setRotationAngle(currentAngleRef.current);
        const frontIdx = calculateFrontCard(currentAngleRef.current);
        setActiveCardIndex(frontIdx);
      }
      // 3. Flick momentum after drag release (exponential damping)
      else if (Math.abs(momentumVelocityRef.current) > 0.4) {
        currentAngleRef.current = (currentAngleRef.current + momentumVelocityRef.current * dt) % 360;
        momentumVelocityRef.current *= Math.exp(-4.2 * dt); // organic decay
        angularVelocityRef.current = momentumVelocityRef.current;
        
        setRotationAngle(currentAngleRef.current);
        const frontIdx = calculateFrontCard(currentAngleRef.current);
        setActiveCardIndex(frontIdx);
      }
      // 4. Autonomous Cruise / Deceleration / Resume
      else {
        momentumVelocityRef.current = 0;

        // Target speed determined by interaction state
        let targetSpeed = 0;
        if (isZoomedRef.current || isModalOpenRef.current || isPaused) {
          targetSpeed = 0; // Frozen! Complete stop when modal is open or a card is selected
        } else if (isHoveredRef.current) {
          targetSpeed = 2.0; // Gentle exploratory drift on hover
        } else {
          targetSpeed = 8.5; // Cruising speed (~42s per revolution)
        }

        // Exponential smoothing acceleration/deceleration for luxurious mechanical flywheel feel
        const accelRate = targetSpeed === 0 ? 6.5 : 4.0;
        angularVelocityRef.current += (targetSpeed - angularVelocityRef.current) * (1 - Math.exp(-accelRate * dt));

        if (Math.abs(angularVelocityRef.current) > 0.02) {
          currentAngleRef.current = (currentAngleRef.current + angularVelocityRef.current * dt) % 360;
          setRotationAngle(currentAngleRef.current);
          const frontIdx = calculateFrontCard(currentAngleRef.current);
          setActiveCardIndex(frontIdx);
        }
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    lastTimeRef.current = performance.now();
    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPaused, prefersReducedMotion, calculateFrontCard]);

  // Scroll Interaction: subtle rolling with page scroll
  useEffect(() => {
    let lastScrollY = window.scrollY;
    const handleScroll = () => {
      if (!containerRef.current || isZoomedRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (inView) {
        const delta = window.scrollY - lastScrollY;
        currentAngleRef.current = (currentAngleRef.current + delta * 0.08) % 360;
        setRotationAngle(currentAngleRef.current);
        setActiveCardIndex(calculateFrontCard(currentAngleRef.current));
      }
      lastScrollY = window.scrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [calculateFrontCard]);

  // Mouse Parallax Tilt
  const handleMouseMove = (e) => {
    if (isMobile) return;
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: x * 4.5,
      y: y * -3.0
    });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
    setHoveredCardId(null);
  };

  // Zoom in & Select Card (Stops scrolling immediately and glides card to center)
  const selectAndZoomCard = useCallback((targetIndex) => {
    setSelectedCardIndex(targetIndex);
    setIsZoomed(true);
    isZoomedRef.current = true;
    setActiveCardIndex(targetIndex);

    // Calculate shortest angular difference to center this target card
    const total = FEATURE_PANELS.length;
    const step = 360 / total;
    const targetCardAngle = targetIndex * step;
    let diff = ((targetCardAngle - currentAngleRef.current) % 360 + 540) % 360 - 180;

    seekTargetRef.current = {
      targetAngle: currentAngleRef.current + diff,
      active: true
    };
    momentumVelocityRef.current = 0;
    angularVelocityRef.current = 0;
  }, []);

  // ── Lightbox / Modal Focused Inspection State (Matching Reference Image) ──
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalIndex, setModalIndex] = useState(0);
  const isModalOpenRef = useRef(false);

  useEffect(() => {
    isModalOpenRef.current = isModalOpen;
  }, [isModalOpen]);

  const openModal = useCallback((index) => {
    setModalIndex(index);
    setIsModalOpen(true);
    isModalOpenRef.current = true;
    setActiveCardIndex(index);
    angularVelocityRef.current = 0;
    momentumVelocityRef.current = 0;
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    isModalOpenRef.current = false;
    // Auto-spin smoothly accelerates back from 0 to cruising speed
  }, []);

  const modalNext = useCallback(() => {
    setModalIndex((prev) => (prev + 1) % FEATURE_PANELS.length);
    setActiveCardIndex((prev) => (prev + 1) % FEATURE_PANELS.length);
  }, []);

  const modalPrev = useCallback(() => {
    setModalIndex((prev) => (prev - 1 + FEATURE_PANELS.length) % FEATURE_PANELS.length);
    setActiveCardIndex((prev) => (prev - 1 + FEATURE_PANELS.length) % FEATURE_PANELS.length);
  }, []);

  // Keyboard navigation for the modal
  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') modalPrev();
      if (e.key === 'ArrowRight') modalNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen, closeModal, modalPrev, modalNext]);

  // Release Zoom & Resume Auto-Spin
  const releaseZoom = useCallback(() => {
    setIsZoomed(false);
    setSelectedCardIndex(null);
    isZoomedRef.current = false;
    seekTargetRef.current = null;
    momentumVelocityRef.current = 0;
  }, []);

  // Card Click Handler: Opens Lightbox Modal matching the user's reference
  const handleCardClick = (e, index) => {
    if (hasMovedRef.current) return;
    if (e && e.stopPropagation) e.stopPropagation();
    openModal(index);
  };

  // Stage Background Click Handler: clicking outside the cards releases zoom
  const handleStageClick = () => {
    if (isZoomed && !hasMovedRef.current) {
      releaseZoom();
    }
  };

  // Drag & Swipe Handlers
  const handlePointerDown = (e) => {
    isDraggingRef.current = true;
    hasMovedRef.current = false;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
    startXRef.current = clientX;
    startYRef.current = clientY;
    lastXRef.current = clientX;
    dragVelocityRef.current = 0;
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current) return;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;

    const deltaX = clientX - lastXRef.current;
    const totalDeltaX = clientX - startXRef.current;
    const totalDeltaY = clientY - startYRef.current;

    // Detect actual drag intention (> 8px movement)
    if (Math.hypot(totalDeltaX, totalDeltaY) > 8) {
      hasMovedRef.current = true;
    }

    lastXRef.current = clientX;

    if (hasMovedRef.current) {
      const degDelta = deltaX * 0.38;
      currentAngleRef.current = (currentAngleRef.current + degDelta) % 360;
      dragVelocityRef.current = degDelta * 30; // convert to approx deg/sec
      setRotationAngle(currentAngleRef.current);
      setActiveCardIndex(calculateFrontCard(currentAngleRef.current));
      
      // If user drags while zoomed, release zoom to allow smooth scrolling
      if (isZoomedRef.current) {
        setIsZoomed(false);
        setSelectedCardIndex(null);
        isZoomedRef.current = false;
      }
    }
  };

  const handlePointerUp = () => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      if (hasMovedRef.current && Math.abs(dragVelocityRef.current) > 2) {
        momentumVelocityRef.current = dragVelocityRef.current;
      }
      setTimeout(() => {
        hasMovedRef.current = false;
      }, 60);
    }
  };

  // Rotate smoothly to bring a specific card to front center (relAngle -> 0)
  const rotateToCard = (targetIndex) => {
    if (isZoomed) {
      selectAndZoomCard(targetIndex);
      return;
    }

    const total = FEATURE_PANELS.length;
    const step = 360 / total;
    const targetCardAngle = targetIndex * step;

    let diff = ((targetCardAngle - currentAngleRef.current) % 360 + 540) % 360 - 180;
    seekTargetRef.current = {
      targetAngle: currentAngleRef.current + diff,
      active: true
    };
    setActiveCardIndex(targetIndex);
  };

  const handlePrev = () => {
    const prev = (activeCardIndex - 1 + FEATURE_PANELS.length) % FEATURE_PANELS.length;
    if (isZoomed) {
      selectAndZoomCard(prev);
    } else {
      rotateToCard(prev);
    }
  };

  const handleNext = () => {
    const next = (activeCardIndex + 1) % FEATURE_PANELS.length;
    if (isZoomed) {
      selectAndZoomCard(next);
    } else {
      rotateToCard(next);
    }
  };

  const activePanel = FEATURE_PANELS[activeCardIndex] || FEATURE_PANELS[0];
  const modalPanel = FEATURE_PANELS[modalIndex] || FEATURE_PANELS[0];

  return (
    <section 
      id="features" 
      ref={containerRef}
      className="pt-24 pb-28 sm:pt-32 sm:pb-36 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto scroll-mt-28 relative z-10 overflow-hidden antialiased"
      style={{
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        textRendering: 'optimizeLegibility',
      }}
    >
      {/* ── Section Header (Canva Editorial Styling) ───────────────────────── */}
      <div className="text-center max-w-4xl mx-auto mb-10 sm:mb-14 relative z-20">
        
        {/* Canva Horizontal-Bar Eyebrow */}
        <div className="inline-flex items-center gap-3 text-[11px] font-mono font-semibold uppercase tracking-[0.22em] mb-4 text-[#8E96A3]">
          <span className="w-6 h-[2px] bg-[#F45B2A]" />
          <span>UNIFIED ARCHITECTURE</span>
          <span className="text-[#4B5568]">•</span>
          <span className="text-[#F4F1EA]">{activePanel.index} / 06</span>
          <span className="text-[#4B5568]">•</span>
          <span style={{ color: activePanel.accent }}>{activePanel.category}</span>
        </div>

        {/* Master Headline */}
        <h2 className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight text-[#F4F1EA] leading-[1.1]">
          Everything you need.{' '}
          <span className="block sm:inline text-[#F45B2A]">
            Nothing getting in your way.
          </span>
        </h2>

        {/* Subheading */}
        <p className="mt-4 text-base sm:text-lg text-[#8E96A3] max-w-2xl mx-auto leading-relaxed">
          Bring your everyday work together without switching between disconnected tools.
        </p>

        {/* Interactive Feature Category Tabs */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {FEATURE_PANELS.map((panel, idx) => {
            const Icon = panel.icon;
            const isActive = idx === activeCardIndex;
            return (
              <button
                key={panel.id}
                type="button"
                onClick={() => rotateToCard(idx)}
                className={`group inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 border ${
                  isActive
                    ? 'bg-[#161A21] text-[#F4F1EA] border-[#F45B2A]'
                    : 'text-[#8E96A3] border-[#303640] bg-[#11141B] hover:text-[#F4F1EA] hover:border-[#4B5568]'
                }`}
              >
                <Icon size={14} style={{ color: isActive ? '#F45B2A' : 'currentColor' }} />
                <span>{panel.tabName}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F45B2A]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── 3D CYLINDRICAL ROLLING GALLERY STAGE ───────────────────────────── */}
      <div 
        ref={stageRef}
        onClick={handleStageClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        onMouseDown={handlePointerDown}
        onMouseMoveCapture={handlePointerMove}
        onMouseUp={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        className="relative w-full h-[600px] sm:h-[660px] md:h-[720px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
        style={{
          perspective: '1400px',
          perspectiveOrigin: '50% 48%',
        }}
      >
        {/* 3D Scene Wrapper with Mouse Parallax Tilt */}
        <div 
          className="relative w-full h-full flex items-center justify-center transition-transform duration-200 ease-out"
          style={{
            transformStyle: 'preserve-3d',
            transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
          }}
        >
          {FEATURE_PANELS.map((panel, i) => {
            const total = FEATURE_PANELS.length;
            const step = 360 / total;

            const relAngle = ((i * step - rotationAngle) % 360 + 540) % 360 - 180;
            const rad = (relAngle * Math.PI) / 180;

            const radiusX = isMobile ? 180 : 440;
            const radiusZ = isMobile ? 130 : 260;

            let x = Math.sin(rad) * radiusX;
            // Native z plane: front card at z = 0 (1:1 physical pixel mapping, zero blur)
            let z = (Math.cos(rad) - 1) * radiusZ; 
            let rotY = -Math.sin(rad) * 24;

            // Normalized depth: 1 = front (z = 0), 0 = deep back (z = -2 * radiusZ)
            const depthNorm = (z + (2 * radiusZ)) / (2 * radiusZ);

            const isHoveredCard = hoveredCardId === panel.id;
            const isFrontCard = depthNorm > 0.88;
            const isThisCardSelected = selectedCardIndex === i && isZoomed;
            const isAnyCardZoomed = isZoomed;

            // Base scale and lighting calculation
            let scale = 0.74 + 0.26 * depthNorm;
            let opacity = 0.40 + 0.60 * Math.pow(depthNorm, 1.2);
            let zIndex = Math.round(depthNorm * 1000) + (isHoveredCard ? 100 : 0);

            // Subtle organic floating levitation (damped when card is selected)
            const floatY = isThisCardSelected ? 0 : Math.sin((rotationAngle * 0.035) + (i * 1.05)) * 5;

            // ── Dynamic Zoom & Selected State (User Request) ────────────────
            if (isThisCardSelected) {
              scale = isMobile ? 1.05 : 1.14;   // Dramatic, crystal-clear zoom-in
              z = isMobile ? 35 : 70;            // Steps into the foreground
              rotY = 0;                          // Directly faces viewer flat
              x = 0;                             // Centers perfectly
              opacity = 1.0;
              zIndex = 9999;                     // Always on top
            } else if (isAnyCardZoomed) {
              // Non-selected cards subtly fade and step back
              opacity = Math.max(0.18, opacity * 0.40);
              scale = scale * 0.92;
            }

            return (
              <div
                key={panel.id}
                onMouseEnter={() => setHoveredCardId(panel.id)}
                onMouseLeave={() => setHoveredCardId(null)}
                onClick={(e) => handleCardClick(e, i)}
                className={`absolute w-[320px] sm:w-[460px] md:w-[530px] rounded-2xl transition-all ${
                  isThisCardSelected ? 'duration-500 ease-out' : 'duration-300'
                } will-change-transform group cursor-pointer`}
                style={{
                  transform: `translate3d(${x}px, ${floatY}px, ${z}px) rotateY(${rotY}deg) scale(${scale})`,
                  opacity: opacity,
                  zIndex: zIndex,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* ── Matte Obsidian Card Container ──────────────────────── */}
                <div 
                  className={`rounded-2xl p-3 sm:p-4 bg-[#161A21] border transition-all duration-300 relative overflow-hidden shadow-2xl ${
                    isThisCardSelected ? 'ring-2 ring-offset-2 ring-offset-[#0D1016]' : ''
                  }`}
                  style={{
                    borderColor: isThisCardSelected 
                      ? '#F45B2A' 
                      : (isHoveredCard || isFrontCard ? '#F45B2A' : '#303640'),
                    boxShadow: isThisCardSelected
                      ? '0 30px 70px -10px rgba(0,0,0,0.9)'
                      : (isFrontCard 
                          ? '0 24px 55px -10px rgba(0,0,0,0.8)'
                          : '0 16px 40px -10px rgba(0,0,0,0.65)'),
                  }}
                >
                  {/* Subtle top edge shine bar */}
                  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

                  {/* Dark shading layer for depth without GPU filter blur */}
                  <div 
                    className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300 z-20"
                    style={{ 
                      backgroundColor: '#000000', 
                      opacity: isThisCardSelected ? 0 : (1 - depthNorm) * 0.55 
                    }} 
                  />

                  {/* ── Mac / FlashEra Header Bar ──────────────────────────── */}
                  <div className="flex items-center justify-between pb-2.5 px-1 border-b border-white/10 relative z-30">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                      <span className="ml-2 font-mono text-[11px] text-[#A0A5B5] hidden sm:inline font-medium">
                        flashera.app{panel.route}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {isThisCardSelected && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            releaseZoom();
                          }}
                          className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-lg animate-pulse"
                          style={{
                            color: '#FFFFFF',
                            backgroundColor: `${panel.accent}40`,
                            borderColor: panel.accent,
                            boxShadow: `0 0 15px ${panel.accentGlow}`,
                          }}
                          title="Click to release and resume spin"
                        >
                          <Play size={10} className="fill-current text-white" />
                          <span>SELECTED • CLICK TO RELEASE</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ── High-DPI Real FlashEra UI Light Mode Image Preview ── */}
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      openModal(i);
                    }}
                    className="relative mt-2.5 rounded-xl overflow-hidden bg-[#F7F7F5] border border-white/15 aspect-[16/10] group/img relative z-30 shadow-md cursor-pointer"
                  >
                    <img 
                      src={panel.image} 
                      alt={`FlashEra ${panel.title} (Light Mode)`}
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover/img:scale-[1.01]"
                      style={{
                        imageRendering: '-webkit-optimize-contrast',
                        transform: 'translateZ(0)',
                      }}
                    />

                    {/* Subtle bottom gradient for smooth transition */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#11141B]/85 via-transparent to-transparent pointer-events-none opacity-30 group-hover/img:opacity-10 transition-opacity" />

                    {/* Quick Explore button on hover / active card */}
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        openModal(i);
                      }}
                      className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/85 backdrop-blur-md border border-white/20 text-xs font-semibold text-white opacity-0 group-hover:opacity-100 transition-opacity duration-150 shadow-lg z-40 cursor-pointer hover:scale-105 active:scale-95"
                    >
                      <span>Explore</span>
                      <ArrowRight size={13} style={{ color: panel.accent }} />
                    </div>
                  </div>

                  {/* ── Razor-Sharp Card Content & Actions ─────────────────── */}
                  <div className="pt-2.5 px-1 relative z-30">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-[#F4F1EA] tracking-tight flex items-center gap-2">
                          <span>{panel.title}</span>
                        </h3>
                        <p className="text-xs sm:text-sm text-[#8E96A3] mt-0.5 line-clamp-2 leading-relaxed font-normal">
                          {panel.description}
                        </p>
                      </div>

                      <NavLink
                        to={panel.route}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-shrink-0 p-2 rounded-xl bg-[#11141B] hover:bg-[#F45B2A] hover:text-[#0D1016] text-[#F4F1EA] transition-colors border border-[#303640]"
                        title={`Open ${panel.tabName}`}
                      >
                        <ExternalLink size={15} />
                      </NavLink>
                    </div>

                    {/* Feature highlights line */}
                    <div className="mt-2.5 pt-2 border-t border-[#262B35] flex flex-wrap items-center gap-2 text-[11px] font-mono text-[#8E96A3]">
                      {panel.badges.map((b, bIdx) => (
                        <React.Fragment key={bIdx}>
                          <span>{b}</span>
                          {bIdx < panel.badges.length - 1 && <span className="text-[#475569]">•</span>}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Left Floating Arrow Navigation Button ─────────────────────────── */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handlePrev();
          }}
          aria-label="Previous feature card"
          className="group absolute left-2 sm:left-6 md:left-8 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-13 sm:h-13 md:w-14 md:h-14 rounded-2xl bg-[#11141B]/90 hover:bg-[#1C222D] border border-white/15 hover:border-white/30 text-white flex items-center justify-center backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.7)] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            borderColor: isHovered || isZoomed ? activePanel.accent : undefined,
            boxShadow: isHovered || isZoomed ? `0 0 25px ${activePanel.accentGlow}` : undefined,
          }}
        >
          <ChevronLeft size={24} className="group-hover:-translate-x-0.5 transition-transform duration-150" />
        </button>

        {/* ── Right Floating Arrow Navigation Button ────────────────────────── */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          aria-label="Next feature card"
          className="group absolute right-2 sm:right-6 md:right-8 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-13 sm:h-13 md:w-14 md:h-14 rounded-2xl bg-[#11141B]/90 hover:bg-[#1C222D] border border-white/15 hover:border-white/30 text-white flex items-center justify-center backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.7)] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            borderColor: isHovered || isZoomed ? activePanel.accent : undefined,
            boxShadow: isHovered || isZoomed ? `0 0 25px ${activePanel.accentGlow}` : undefined,
          }}
        >
          <ChevronRight size={24} className="group-hover:translate-x-0.5 transition-transform duration-150" />
        </button>

        {/* ── Floating Release & Resume Spin Pill when Zoomed ──────────────── */}
        {isZoomed && (
          <div className="absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-50 animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                releaseZoom();
              }}
              aria-label="Release zoomed card and resume spin"
              className="flex items-center gap-2.5 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#11141B]/95 hover:bg-[#1C222D] border text-white font-medium text-xs sm:text-sm backdrop-blur-xl shadow-[0_15px_40px_rgba(0,0,0,0.85)] transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              style={{
                boxShadow: `0 10px 30px -5px ${activePanel.accentGlow}, 0 0 25px ${activePanel.accent}35`,
                borderColor: activePanel.accent,
              }}
            >
              <span className="w-2.5 h-2.5 rounded-full animate-ping" style={{ backgroundColor: activePanel.accent }} />
              <span className="text-white/80">
                Viewing <strong className="text-white">{activePanel.tabName}</strong>
              </span>
              <span className="text-white/30">•</span>
              <span className="text-[#FFC247] flex items-center gap-1.5 font-bold">
                Release & Resume Spin
                <Play size={12} className="fill-current text-[#FFC247]" />
              </span>
            </button>
          </div>
        )}

        {/* ── Floor Glow / Perspective Ellipse Reflection ──────────────────── */}
        <div 
          className="absolute bottom-2 left-1/2 -translate-x-1/2 w-[70%] h-8 rounded-full blur-xl pointer-events-none opacity-40 transition-colors duration-500"
          style={{
            background: `radial-gradient(ellipse at center, ${activePanel.accent} 0%, transparent 70%)`
          }}
        />
      </div>

      {/* ── IMMERSIVE LIGHTBOX MODAL (Matching User Reference Image) ───────── */}
      {isModalOpen && modalPanel && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/90 backdrop-blur-xl animate-in fade-in duration-200"
          onClick={closeModal}
        >
          {/* ── Top-Right Close Button (X) ────────────────────────── */}
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close modal and resume spin"
            className="fixed top-4 right-4 sm:top-6 sm:right-8 z-[100000] p-2.5 rounded-full text-white/80 hover:text-white bg-white/10 hover:bg-white/25 transition-all hover:scale-110 active:scale-95 cursor-pointer backdrop-blur-md shadow-2xl border border-white/20"
          >
            <X size={28} className="text-white" />
          </button>

          {/* ── Left Navigation Arrow ─────────────────────────────── */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              modalPrev();
            }}
            aria-label="Previous project"
            className="group fixed left-2 sm:left-6 top-1/2 -translate-y-1/2 z-[100000] w-12 h-12 sm:w-14 sm:h-14 rounded-2xl text-white/90 hover:text-white bg-[#11141B]/95 hover:bg-[#1C222D] border border-white/20 hover:border-white/40 flex items-center justify-center backdrop-blur-xl shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              borderColor: modalPanel.accent,
              boxShadow: `0 0 30px ${modalPanel.accentGlow}`
            }}
          >
            <ChevronLeft size={30} className="group-hover:-translate-x-0.5 transition-transform" />
          </button>

          {/* ── Right Navigation Arrow ────────────────────────────── */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              modalNext();
            }}
            aria-label="Next project"
            className="group fixed right-2 sm:right-6 top-1/2 -translate-y-1/2 z-[100000] w-12 h-12 sm:w-14 sm:h-14 rounded-2xl text-white/90 hover:text-white bg-[#11141B]/95 hover:bg-[#1C222D] border border-white/20 hover:border-white/40 flex items-center justify-center backdrop-blur-xl shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
            style={{
              borderColor: modalPanel.accent,
              boxShadow: `0 0 30px ${modalPanel.accentGlow}`
            }}
          >
            <ChevronRight size={30} className="group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* ── Centered Project Modal Card (Matching Reference Screenshot) ── */}
          <div 
            className="relative w-full max-w-2xl sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#151922] border p-5 sm:p-7 md:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.95)] z-[99999] transition-all duration-300 animate-in zoom-in-95 custom-scrollbar"
            style={{
              borderColor: modalPanel.accent,
              boxShadow: `0 30px 90px rgba(0,0,0,0.95), 0 0 50px ${modalPanel.accentGlow}`
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top highlight shine line */}
            <div 
              className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-current to-transparent pointer-events-none"
              style={{ color: modalPanel.accent }}
            />

            {/* ── Heading: IMAGE PROJECT (Matching Reference) ────── */}
            <div className="text-center mb-5 sm:mb-6">
              <h3 
                className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-wider transition-colors duration-300"
                style={{ color: modalPanel.accent }}
              >
                {modalPanel.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#A0A5B5] mt-1 font-medium max-w-xl mx-auto">
                {modalPanel.tagline} • {modalPanel.description}
              </p>
            </div>

            {/* ── Metadata Grid (Project, Client, Languages, Preview) ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 py-3.5 px-4 sm:px-5 rounded-xl bg-[#11141B]/90 border border-white/10 text-xs sm:text-sm font-mono text-[#D1D5DB] mb-5">
              <div className="flex items-center gap-2 overflow-hidden">
                <Layers size={15} style={{ color: modalPanel.accent }} className="shrink-0" />
                <span className="text-[#858A96] shrink-0">Project :</span>
                <span className="font-semibold text-white truncate">{modalPanel.tabName}</span>
              </div>

              <div className="flex items-center gap-2 overflow-hidden">
                <Globe size={15} style={{ color: modalPanel.accent }} className="shrink-0" />
                <span className="text-[#858A96] shrink-0">Client :</span>
                <span className="font-semibold text-white truncate">FlashEra • {modalPanel.category}</span>
              </div>

              <div className="flex items-center gap-2 overflow-hidden">
                <Code size={15} style={{ color: modalPanel.accent }} className="shrink-0" />
                <span className="text-[#858A96] shrink-0">Languages :</span>
                <span className="font-semibold text-white truncate">{modalPanel.techStack}</span>
              </div>

              <div className="flex items-center gap-2 overflow-hidden">
                <ExternalLink size={15} style={{ color: modalPanel.accent }} className="shrink-0" />
                <span className="text-[#858A96] shrink-0">Preview :</span>
                <NavLink
                  to={modalPanel.route}
                  className="font-semibold hover:underline flex items-center gap-1 transition-colors truncate"
                  style={{ color: modalPanel.accent }}
                >
                  flashera.app{modalPanel.route}
                </NavLink>
              </div>
            </div>

            {/* ── High-Resolution Light Mode Image Preview ────────── */}
            <div className="relative rounded-xl overflow-hidden bg-[#F7F7F5] border border-white/15 aspect-[16/10] shadow-2xl">
              <img 
                src={modalPanel.image} 
                alt={`FlashEra ${modalPanel.title}`}
                className="w-full h-full object-cover object-top"
                style={{ imageRendering: '-webkit-optimize-contrast' }}
              />
            </div>

            {/* ── Bottom Action Row ─────────────────────────────────── */}
            <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#94A3B8]">
                {modalPanel.badges.map((b, bIdx) => (
                  <React.Fragment key={bIdx}>
                    <span>{b}</span>
                    {bIdx < modalPanel.badges.length - 1 && <span className="text-[#475569]">•</span>}
                  </React.Fragment>
                ))}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all cursor-pointer"
                >
                  Close & Resume Spin
                </button>
                <NavLink
                  to={modalPanel.route}
                  className="px-4 py-2 rounded-xl font-semibold text-xs text-white transition-all flex items-center gap-1.5 shadow-lg hover:brightness-110 active:scale-95"
                  style={{ backgroundColor: modalPanel.accent }}
                >
                  <span>Open {modalPanel.tabName}</span>
                  <ArrowRight size={13} />
                </NavLink>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
