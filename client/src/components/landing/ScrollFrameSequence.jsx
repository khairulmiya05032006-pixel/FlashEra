import React, { useEffect, useRef, useState, useCallback } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { 
  Sparkles, 
  ArrowDown, 
  CheckCircle2, 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight
} from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 25;
const FRAME_BASE_PATH = '/images/landing_frames';

// 4 Narrative Stages mapped to scroll progression
const STAGES = [
  {
    step: '01',
    title: 'Capture',
    tagline: 'Capture what matters instantly.',
    description: 'Jot rich markdown notes, clip documents, and create high-priority sprint tasks with zero mental overhead.',
    range: [0.0, 0.28],
    accent: '#FF3E00',
    highlight: 'Markdown notes & documents vault',
  },
  {
    step: '02',
    title: 'Organize',
    tagline: 'Bring everything together.',
    description: 'Your calendar, meeting links, and sprint deadlines unified in one seamless, connected matrix.',
    range: [0.28, 0.55],
    accent: '#FF8A00',
    highlight: 'Two-way calendar & task sync',
  },
  {
    step: '03',
    title: 'Execute',
    tagline: 'Turn ideas into high-velocity action.',
    description: 'Collaborate with zero-latency encrypted peer-to-peer video rooms and real-time live sync.',
    range: [0.55, 0.82],
    accent: '#38BDF8',
    highlight: 'Encrypted P2P meetings & screen share',
  },
  {
    step: '04',
    title: 'Move Forward',
    tagline: 'Keep moving forward with AI.',
    description: 'Gemini AI intelligence summarizes lengthy documents, drafts sprint plans, and surfaces proactive insights.',
    range: [0.82, 1.0],
    accent: '#A78BFA',
    highlight: 'Gemini multimodal AI reasoning',
  },
];

export default function ScrollFrameSequence() {
  const containerRef = useRef(null);
  const pinSectionRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const loadedCountRef = useRef(0);
  const activeFrameRef = useRef(0);
  const rafIdRef = useRef(null);
  const autoplayTimerRef = useRef(null);

  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentFrameDisplay, setCurrentFrameDisplay] = useState(1);

  // Helper to get frame path with fallback support
  const getFrameSrc = (index) => {
    const pad = String(index + 1).padStart(3, '0');
    return `${FRAME_BASE_PATH}/ezgif-frame-${pad}.jpg`;
  };

  // Draw a frame onto canvas with cover aspect ratio
  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let targetIdx = Math.min(FRAME_COUNT - 1, Math.max(0, Math.round(frameIndex)));

    // Use requested frame or fallback to the nearest available loaded frame
    let img = imagesRef.current[targetIdx];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 0; offset < FRAME_COUNT; offset++) {
        const candidate = imagesRef.current[offset];
        if (candidate && candidate.complete && candidate.naturalWidth > 0) {
          img = candidate;
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    activeFrameRef.current = targetIdx;
    setCurrentFrameDisplay(targetIdx + 1);

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    // Aspect ratio cover math (centers the image without stretching)
    const hRatio = cw / iw;
    const vRatio = ch / ih;
    const ratio = Math.max(hRatio, vRatio);
    const sw = iw * ratio;
    const sh = ih * ratio;
    const sx = (cw - sw) / 2;
    const sy = (ch - sh) / 2;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, sx, sy, sw, sh);
  }, []);

  // Update canvas buffer size matching viewport and pixel ratio
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();

    if (rect.width > 0 && rect.height > 0) {
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      drawFrame(activeFrameRef.current);
    }
  }, [drawFrame]);

  // Preload frame assets progressively
  useEffect(() => {
    const images = [];
    imagesRef.current = images;

    // 1. Load First Frame with high priority
    const firstImg = new Image();
    firstImg.src = getFrameSrc(0);
    images[0] = firstImg;
    firstImg.onload = () => {
      loadedCountRef.current += 1;
      setIsReady(true);
      resizeCanvas();
      drawFrame(0);
      ScrollTrigger.refresh();
    };
    firstImg.onerror = () => {
      // Fallback path in case folder is named landing_frmaes
      firstImg.src = `/images/landing_frmaes/ezgif-frame-001.jpg`;
    };

    // 2. Preload remaining frames
    for (let i = 1; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src = getFrameSrc(i);
      img.onerror = () => {
        const pad = String(i + 1).padStart(3, '0');
        img.src = `/images/landing_frmaes/ezgif-frame-${pad}.jpg`;
      };
      img.onload = () => {
        loadedCountRef.current += 1;
      };
      images[i] = img;
    }

    window.addEventListener('resize', resizeCanvas);
    const loadTimeout = setTimeout(() => {
      resizeCanvas();
      ScrollTrigger.refresh();
    }, 500);

    return () => {
      clearTimeout(loadTimeout);
      window.removeEventListener('resize', resizeCanvas);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    };
  }, [drawFrame, resizeCanvas]);

  // GSAP ScrollTrigger Pinned Scroll Scrubbing
  useEffect(() => {
    if (!containerRef.current || !pinSectionRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        pin: pinSectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.3,
        anticipatePin: 1,
        onUpdate: (self) => {
          if (isPlaying) return;

          const p = self.progress;
          setScrollProgress(p);

          const targetIndex = Math.min(
            FRAME_COUNT - 1,
            Math.max(0, Math.floor(p * FRAME_COUNT))
          );

          if (targetIndex !== activeFrameRef.current) {
            if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
            rafIdRef.current = requestAnimationFrame(() => {
              drawFrame(targetIndex);
            });
          }

          // Update active stage
          const stageIdx = STAGES.findIndex((s) => p >= s.range[0] && p <= s.range[1]);
          if (stageIdx !== -1 && stageIdx !== activeStageIndex) {
            setActiveStageIndex(stageIdx);
          }
        },
      });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [isPlaying, drawFrame, activeStageIndex]);

  // Autoplay functionality: Allows users to click "Play Light Trails"
  const toggleAutoplay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    } else {
      setIsPlaying(true);
      let currentIdx = activeFrameRef.current;
      autoplayTimerRef.current = setInterval(() => {
        currentIdx = (currentIdx + 1) % FRAME_COUNT;
        drawFrame(currentIdx);
        const p = currentIdx / (FRAME_COUNT - 1);
        setScrollProgress(p);
        const stageIdx = STAGES.findIndex((s) => p >= s.range[0] && p <= s.range[1]);
        if (stageIdx !== -1) setActiveStageIndex(stageIdx);
      }, 70); // ~14fps cinematic playback
    }
  };

  // Step forward or backward manually
  const stepFrame = (direction) => {
    if (isPlaying) {
      setIsPlaying(false);
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    }
    const newIdx = Math.max(0, Math.min(FRAME_COUNT - 1, activeFrameRef.current + direction));
    drawFrame(newIdx);
    const p = newIdx / (FRAME_COUNT - 1);
    setScrollProgress(p);
    const stageIdx = STAGES.findIndex((s) => p >= s.range[0] && p <= s.range[1]);
    if (stageIdx !== -1) setActiveStageIndex(stageIdx);
  };

  // Scrub directly to a stage
  const jumpToStage = (idx) => {
    if (isPlaying) {
      setIsPlaying(false);
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    }
    const stage = STAGES[idx];
    const targetP = (stage.range[0] + stage.range[1]) / 2;
    const targetFrame = Math.round(targetP * (FRAME_COUNT - 1));
    drawFrame(targetFrame);
    setScrollProgress(targetP);
    setActiveStageIndex(idx);

    const container = containerRef.current;
    if (container) {
      const containerTop = container.offsetTop;
      const totalScrollable = container.offsetHeight - window.innerHeight;
      const targetScrollY = containerTop + targetP * totalScrollable;
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
    }
  };

  // Direct scrub slider change
  const handleSliderChange = (e) => {
    if (isPlaying) {
      setIsPlaying(false);
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    }
    const targetIdx = parseInt(e.target.value, 10);
    drawFrame(targetIdx);
    const p = targetIdx / (FRAME_COUNT - 1);
    setScrollProgress(p);
    const stageIdx = STAGES.findIndex((s) => p >= s.range[0] && p <= s.range[1]);
    if (stageIdx !== -1) setActiveStageIndex(stageIdx);
  };

  const activeStage = STAGES[activeStageIndex] || STAGES[0];

  return (
    <div
      id="sequence-container"
      ref={containerRef}
      className="relative w-full h-[250vh] sm:h-[300vh] bg-[#0D1016]"
    >
      {/* ── GSAP Pinned Section (Pinned 100vh by ScrollTrigger) ── */}
      <div
        ref={pinSectionRef}
        className="w-full h-screen overflow-hidden flex flex-col justify-between relative"
      >
        {/* Background Canvas Rendering Light Trails Sequence */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-500"
          style={{
            opacity: isReady ? 1 : 0.4,
            filter: 'brightness(1.05) contrast(1.1)',
          }}
        />

        {/* Subtle Canva Obsidian Gradient Overlays */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at center, rgba(13,16,22,0.28) 0%, rgba(13,16,22,0.82) 72%, #0D1016 100%)',
          }}
        />
        <div className="absolute top-0 left-0 w-full h-36 bg-gradient-to-b from-[#0D1016] via-[#0D1016]/80 to-transparent pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-full h-36 bg-gradient-to-t from-[#0D1016] via-[#0D1016]/80 to-transparent pointer-events-none" />

        {/* ── Foreground Content Layout ──────────────────────────────────── */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-10 pt-24 sm:pt-28 pb-6 sm:pb-8 h-full flex flex-col justify-between">
          
          {/* Top Bar: Frame Counter & Controls */}
          <div className="flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-[#8E96A3]">
              <span className="tracking-wider uppercase text-[11px] font-bold text-[#D9A434]">Cinematic Light Trails</span>
              <span className="text-[#4B5568]">•</span>
              <span className="text-[#F45B2A] font-bold">
                Frame {String(currentFrameDisplay).padStart(2, '0')}/{FRAME_COUNT}
              </span>
            </div>

            {/* Quick Interactive Animation Controls */}
            <div className="flex items-center gap-2 bg-[#161A21] border border-[#303640] p-1.5 rounded-xl">
              <button
                onClick={() => stepFrame(-1)}
                title="Previous Frame"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors cursor-pointer border-none bg-transparent"
              >
                <ChevronLeft size={16} />
              </button>

              <button
                onClick={toggleAutoplay}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border-none"
                style={{
                  background: isPlaying ? '#262B35' : '#F45B2A',
                  color: isPlaying ? '#F4F1EA' : '#0D1016',
                }}
              >
                {isPlaying ? (
                  <>
                    <Pause size={13} />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play size={13} fill="currentColor" />
                    <span>Play Light Trails</span>
                  </>
                )}
              </button>

              <button
                onClick={() => stepFrame(1)}
                title="Next Frame"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#8E96A3] hover:text-[#F4F1EA] hover:bg-white/10 transition-colors cursor-pointer border-none bg-transparent"
              >
                <ChevronRight size={16} />
              </button>

              <div className="hidden md:flex items-center gap-2 pl-2 border-l border-[#303640] text-xs font-mono text-[#8E96A3]">
                <ArrowDown size={13} className="text-[#F45B2A]" />
                <span>or Scroll to scrub</span>
              </div>
            </div>
          </div>

          {/* Middle: Headlines & Narrative Focus */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto">
            {/* Left Headline */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-3 text-[11px] font-mono font-semibold tracking-[0.22em] uppercase text-[#8E96A3] mb-3">
                <span className="w-6 h-[2px] bg-[#F45B2A]" />
                <span>SCROLL-DRIVEN SEQUENCE</span>
              </div>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#F4F1EA] leading-[1.08] max-w-2xl">
                Work flows <br />
                <span className="text-[#F45B2A]">
                  better together.
                </span>
              </h2>
              <p className="mt-4 sm:mt-6 text-sm sm:text-base text-[#8E96A3] max-w-xl leading-relaxed">
                Experience high-velocity momentum. FlashEra combines tasks, meetings, documents, and Gemini AI into one seamless flow.
              </p>
            </div>

            {/* Right: Dynamic Active Stage Card */}
            <div className="lg:col-span-5">
              <div 
                className="p-6 sm:p-7 rounded-2xl border transition-all duration-300 relative overflow-hidden shadow-2xl"
                style={{
                  background: '#161A21',
                  borderColor: '#303640',
                }}
              >
                {/* Clean Canva Orange Top Line */}
                <div 
                  className="absolute top-0 left-0 right-0 h-[3px] transition-all duration-500"
                  style={{ backgroundColor: '#F45B2A' }}
                />

                <div className="flex items-center justify-between mb-3">
                  <span 
                    className="text-3xl font-extrabold font-mono transition-colors duration-300"
                    style={{ color: activeStage.accent }}
                  >
                    {activeStage.step}
                  </span>
                  <span 
                    className="text-xs uppercase font-extrabold tracking-widest transition-colors duration-300"
                    style={{
                      color: activeStage.accent,
                    }}
                  >
                    {activeStage.title}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-white mb-2">
                  {activeStage.tagline}
                </h3>

                <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed mb-4">
                  {activeStage.description}
                </p>

                {/* Capability badge */}
                <div className="pt-3 border-t border-[#252A38] flex items-center gap-2 text-xs text-[#E2E8F0]">
                  <CheckCircle2 size={15} className="text-[#22C55E] shrink-0" />
                  <span className="font-semibold">{activeStage.highlight}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar: 4 Interactive Workflow Stage Switchers & Scrub Slider */}
          <div className="w-full space-y-3">
            {/* Clickable Stage Switchers */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {STAGES.map((s, idx) => {
                const isActive = activeStageIndex === idx;
                return (
                  <button
                    key={s.step}
                    data-stage-index={idx}
                    onClick={() => jumpToStage(idx)}
                    className={`p-2 sm:p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#161A21] border-[#F45B2A]'
                        : 'bg-[#11141B] border-[#303640] opacity-75 hover:opacity-100 hover:border-[#4B5568]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] sm:text-xs font-mono font-bold">
                      <span style={{ color: isActive ? '#F45B2A' : '#8E96A3' }}>{s.step}</span>
                      <span className="hidden sm:inline text-[#F4F1EA] font-sans font-medium text-[11px]">
                        {s.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive Drag/Click Scrubber Bar */}
            <div className="relative flex items-center gap-3">
              <input
                type="range"
                min="0"
                max={FRAME_COUNT - 1}
                value={activeFrameRef.current}
                onChange={handleSliderChange}
                aria-label="Timeline sequence scrubber"
                className="w-full h-1.5 bg-[#262B35] rounded-lg appearance-none cursor-pointer accent-[#F45B2A] hover:accent-[#FF6B3D]"
              />
              <span className="text-[10px] font-mono text-[#8E96A3] shrink-0">
                {Math.round(scrollProgress * 100)}%
              </span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
