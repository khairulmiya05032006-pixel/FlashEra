import React, { useRef, useEffect, useState } from 'react';
import {
  Layers,
  CalendarCheck,
  Zap,
  ArrowRight,
  CheckSquare,
  Video,
  Clock,
  Bot,
  Target,
  ListChecks,
  FolderOpen,
  PenTool,
  FileSearch,
} from 'lucide-react';

/* ─────────── Step Data (Light / White Theme) ─────────── */
const STEPS = [
  {
    step: '01',
    name: 'Capture',
    stage: 'CAPTURE',
    title: 'Centralize your work in one place.',
    description:
      'Create tasks, take rich markdown notes, and organize documents without switching between disconnected apps.',
    icon: Layers,
    accent: '#F45B2A',
    tags: ['Task Management', 'Rich Notes', 'Document Vault'],
    tagIcons: [CheckSquare, PenTool, FolderOpen],
    linkText: 'Learn more about Capture',
    illustration: (accent) => (
      <svg viewBox="0 0 320 180" fill="none" className="w-full h-full">
        {/* Background Dot Matrix */}
        {Array.from({ length: 6 }).map((_, r) =>
          Array.from({ length: 12 }).map((_, c) => (
            <circle
              key={`${r}-${c}`}
              cx={16 + c * 26}
              cy={16 + r * 26}
              r="1"
              fill="#C8C0B4"
              opacity="0.55"
            />
          ))
        )}

        {/* Input Flow Line */}
        <path
          d="M 20 90 L 58 90"
          stroke={accent}
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.7"
        />
        <circle cx="58" cy="90" r="3" fill={accent} />

        {/* Output Flow Line */}
        <path
          d="M 262 90 L 300 90"
          stroke={accent}
          strokeWidth="1.5"
          strokeDasharray="4 3"
          opacity="0.7"
        />
        <polygon points="296,87 304,90 296,93" fill={accent} opacity="0.9" />

        {/* Central Workspace Card Stack */}
        <g transform="translate(68, 25)">
          <rect
            x="18"
            y="24"
            width="168"
            height="110"
            rx="14"
            fill="#F3EFE6"
            stroke="#DDD6CA"
            strokeWidth="1.2"
          />
          <rect
            x="9"
            y="12"
            width="168"
            height="110"
            rx="14"
            fill="#FAF8F4"
            stroke="#D6CEC1"
            strokeWidth="1.2"
          />
          <rect
            x="0"
            y="0"
            width="168"
            height="110"
            rx="14"
            fill="#FFFFFF"
            stroke="#C8C0B4"
            strokeWidth="1.4"
          />

          {/* Card Window Header */}
          <rect x="0" y="0" width="168" height="26" rx="14" fill="#F4F1EA" />
          <rect x="0" y="14" width="168" height="12" fill="#F4F1EA" />
          <circle cx="14" cy="13" r="3.5" fill="#EF4444" opacity="0.75" />
          <circle cx="25" cy="13" r="3.5" fill="#F59E0B" opacity="0.75" />
          <circle cx="36" cy="13" r="3.5" fill="#10B981" opacity="0.75" />
          <rect x="52" y="9" width="60" height="8" rx="4" fill="#E0D9CD" />

          {/* Task 1 Row (Completed) */}
          <rect
            x="12"
            y="36"
            width="144"
            height="20"
            rx="6"
            fill="#FAF8F4"
            stroke="#E6DFD3"
            strokeWidth="1"
          />
          <circle
            cx="22"
            cy="46"
            r="5"
            fill={accent}
            opacity="0.16"
            stroke={accent}
            strokeWidth="1"
          />
          <path
            d="M20 46 L21.5 47.5 L24 44.5"
            stroke={accent}
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="33" y="44" width="70" height="4" rx="2" fill="#4B5563" />
          <rect x="118" y="42" width="28" height="8" rx="4" fill={accent} opacity="0.2" />

          {/* Task 2 Row */}
          <rect
            x="12"
            y="61"
            width="144"
            height="20"
            rx="6"
            fill="#FAF8F4"
            stroke="#E6DFD3"
            strokeWidth="1"
          />
          <circle
            cx="22"
            cy="71"
            r="5"
            fill="#FFFFFF"
            stroke="#CFC7B9"
            strokeWidth="1"
          />
          <rect x="33" y="69" width="85" height="4" rx="2" fill="#7D8593" />
          <rect x="126" y="67" width="20" height="8" rx="4" fill="#D8D1C5" />

          {/* Task 3 Row */}
          <rect
            x="12"
            y="86"
            width="144"
            height="16"
            rx="6"
            fill="#FAF8F4"
            stroke="#ECE6DA"
            strokeWidth="1"
          />
          <circle
            cx="22"
            cy="94"
            r="4"
            fill="#FFFFFF"
            stroke="#D8D1C5"
            strokeWidth="1"
          />
          <rect x="33" y="92" width="55" height="4" rx="2" fill="#9CA3AF" />
        </g>
      </svg>
    ),
  },
  {
    step: '02',
    name: 'Plan',
    stage: 'PLAN',
    title: 'Organize your schedule and meetings.',
    description:
      'Coordinate calendar events, set sprint deadlines, and launch encrypted peer-to-peer video rooms with a single click.',
    icon: CalendarCheck,
    accent: '#D97706',
    tags: ['Calendar', 'Video Rooms', 'Sprint Planning'],
    tagIcons: [Clock, Video, Target],
    linkText: 'Learn more about Plan',
    illustration: (accent) => (
      <svg viewBox="0 0 320 180" fill="none" className="w-full h-full">
        {/* Background Dot Matrix */}
        {Array.from({ length: 6 }).map((_, r) =>
          Array.from({ length: 12 }).map((_, c) => (
            <circle
              key={`${r}-${c}`}
              cx={16 + c * 26}
              cy={16 + r * 26}
              r="1"
              fill="#C8C0B4"
              opacity="0.55"
            />
          ))
        )}

        {/* Main Calendar Window */}
        <g transform="translate(45, 18)">
          <rect
            width="180"
            height="135"
            rx="14"
            fill="#FFFFFF"
            stroke="#CFC7B9"
            strokeWidth="1.4"
          />

          {/* Header */}
          <rect width="180" height="28" rx="14" fill="#F4F1EA" />
          <rect y="16" width="180" height="12" fill="#F4F1EA" />
          <circle cx="16" cy="14" r="3.5" fill="#EF4444" opacity="0.75" />
          <circle cx="27" cy="14" r="3.5" fill="#F59E0B" opacity="0.75" />
          <circle cx="38" cy="14" r="3.5" fill="#10B981" opacity="0.75" />
          <text
            x="110"
            y="18"
            textAnchor="middle"
            fill="#B45309"
            fontSize="9"
            fontWeight="700"
            fontFamily="monospace"
          >
            Sprint Timeline
          </text>

          {/* Days Header */}
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <text
              key={d + i}
              x={18 + i * 22}
              y="44"
              textAnchor="middle"
              fill="#6E7684"
              fontSize="7.5"
              fontWeight="700"
            >
              {d}
            </text>
          ))}

          {/* Calendar Grid Cells */}
          {Array.from({ length: 21 }).map((_, i) => {
            const row = Math.floor(i / 7);
            const col = i % 7;
            const dayNum = i + 10;
            const isHighlight = dayNum === 14 || dayNum === 18;
            const isToday = dayNum === 15;
            return (
              <g key={i}>
                {isHighlight && (
                  <rect
                    x={8 + col * 22}
                    y={50 + row * 22}
                    width="20"
                    height="17"
                    rx="5"
                    fill="#FEF3C7"
                    stroke="#F59E0B"
                    strokeWidth="0.9"
                  />
                )}
                {isToday && (
                  <rect
                    x={8 + col * 22}
                    y={50 + row * 22}
                    width="20"
                    height="17"
                    rx="5"
                    fill="#FFEDD5"
                    stroke="#F45B2A"
                    strokeWidth="1"
                  />
                )}
                <text
                  x={18 + col * 22}
                  y={62 + row * 22}
                  textAnchor="middle"
                  fill={isToday ? '#E04D1F' : isHighlight ? '#B45309' : '#4B5563'}
                  fontSize="8"
                  fontWeight={isToday || isHighlight ? '800' : '500'}
                >
                  {dayNum}
                </text>
              </g>
            );
          })}
        </g>

        {/* Floating Meeting Callout Card */}
        <g
          transform="translate(195, 80)"
          filter="drop-shadow(0 6px 14px rgba(17,20,27,0.08))"
        >
          <rect
            width="105"
            height="65"
            rx="10"
            fill="#FFFFFF"
            stroke="#F59E0B"
            strokeWidth="1.2"
          />
          <rect width="105" height="18" rx="10" fill="#FAF8F4" />
          <rect y="10" width="105" height="8" fill="#FAF8F4" />
          <circle cx="12" cy="9" r="3" fill="#10B981" />
          <text x="20" y="12" fill="#11141B" fontSize="7" fontWeight="700">
            Instant Meeting
          </text>

          <rect x="8" y="24" width="60" height="4" rx="2" fill={accent} opacity="0.85" />
          <rect x="8" y="32" width="45" height="3" rx="1.5" fill="#9CA3AF" />

          <rect
            x="8"
            y="44"
            width="89"
            height="14"
            rx="4"
            fill="#FEF3C7"
            stroke="#F59E0B"
            strokeWidth="0.8"
          />
          <text
            x="52"
            y="54"
            textAnchor="middle"
            fill="#B45309"
            fontSize="7"
            fontWeight="700"
          >
            Join Video Room →
          </text>
        </g>
      </svg>
    ),
  },
  {
    step: '03',
    name: 'Execute',
    stage: 'EXECUTE',
    title: 'Accelerate with intelligent AI assistance.',
    description:
      'Use Gemini AI to extract action items, summarize lengthy documents, and transform notes directly into prioritized tasks.',
    icon: Zap,
    accent: '#7C3AED',
    tags: ['AI Extraction', 'Auto-Prioritize', 'Summarization'],
    tagIcons: [Bot, ListChecks, FileSearch],
    linkText: 'Learn more about Execute',
    illustration: (accent) => (
      <svg viewBox="0 0 320 180" fill="none" className="w-full h-full">
        {/* Background Dot Matrix */}
        {Array.from({ length: 6 }).map((_, r) =>
          Array.from({ length: 12 }).map((_, c) => (
            <circle
              key={`${r}-${c}`}
              cx={16 + c * 26}
              cy={16 + r * 26}
              r="1"
              fill="#C8C0B4"
              opacity="0.55"
            />
          ))
        )}

        {/* Connection rays from central AI */}
        {[
          { x: 55, y: 40 },
          { x: 265, y: 40 },
          { x: 55, y: 140 },
          { x: 265, y: 140 },
        ].map((pt, i) => (
          <line
            key={i}
            x1="160"
            y1="90"
            x2={pt.x}
            y2={pt.y}
            stroke={accent}
            strokeWidth="1.2"
            strokeDasharray="3 3"
            opacity="0.45"
          />
        ))}

        {/* Surrounding Context Nodes */}
        {[
          { x: 55, y: 40, label: 'Tasks', sub: 'Prioritized' },
          { x: 265, y: 40, label: 'Docs', sub: 'Indexed' },
          { x: 55, y: 140, label: 'Notes', sub: 'Summarized' },
          { x: 265, y: 140, label: 'Meetings', sub: 'Transcribed' },
        ].map((node, i) => (
          <g key={i} transform={`translate(${node.x - 38}, ${node.y - 18})`}>
            <rect
              width="76"
              height="36"
              rx="8"
              fill="#FFFFFF"
              stroke="#DED7CB"
              strokeWidth="1.1"
            />
            <text
              x="38"
              y="16"
              textAnchor="middle"
              fill="#11141B"
              fontSize="8"
              fontWeight="700"
            >
              {node.label}
            </text>
            <text
              x="38"
              y="27"
              textAnchor="middle"
              fill={accent}
              fontSize="6.5"
              fontWeight="600"
            >
              {node.sub}
            </text>
          </g>
        ))}

        {/* Central Gemini AI Core */}
        <g transform="translate(160, 90)">
          <circle r="36" fill={accent} opacity="0.08" />
          <circle r="28" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" />
          <path d="M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z" fill={accent} />
          <circle r="3" fill="#11141B" />
        </g>
      </svg>
    ),
  },
];

/* ─────────── Speed & Scale Stats ─────────── */
const STATS = [
  {
    value: '210',
    suffix: '+',
    label: 'Global PoP Locations',
    sub: 'Ultra-low latency worldwide',
    color: '#F45B2A',
  },
  {
    value: '<180',
    suffix: 'ms',
    label: 'AI Execution Latency',
    sub: 'Streamed Gemini responses',
    color: '#F45B2A',
  },
  {
    value: '99.9',
    suffix: '%',
    label: 'Platform Uptime SLA',
    sub: 'Guaranteed operational stability',
    color: '#D97706',
  },
  {
    value: 'Zero',
    suffix: '',
    label: 'Data Leakage Policy',
    sub: 'Encrypted P2P workspace',
    color: '#5C6470',
  },
];

/* ─────────── Animated Counter Hook ─────────── */
function useCountUp(target, duration = 1600, inView = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    const num = parseFloat(target);
    if (Number.isNaN(num)) {
      setValue(target);
      return undefined;
    }
    const startTime = performance.now();
    let rafId;
    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = eased * num;
      setValue(Number.isInteger(num) ? Math.round(current) : parseFloat(current.toFixed(1)));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration, inView]);
  return value;
}

/* ─────────── Individual Step Card Component ─────────── */
function StepCard({ step }) {
  const Icon = step.icon;
  return (
    <div
      className="group relative rounded-2xl bg-white overflow-hidden transition-all duration-300 flex flex-col hover:-translate-y-0.5"
      style={{
        border: '1px solid #E6DFD3',
        boxShadow: '0 10px 30px rgba(17, 20, 27, 0.04)',
      }}
    >
      {/* Top Coral Accent Line */}
      <div className="h-[2.5px] w-full bg-[#F45B2A]" />

      {/* Card Header */}
      <div className="p-7 pb-4">
        <div className="flex items-center justify-between mb-4">
          <span className="text-4xl font-black font-mono tracking-tight text-[#F45B2A]">
            {step.step}
          </span>

          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#FAF8F4] text-[#F45B2A] transition-transform duration-300 group-hover:scale-105"
            style={{ border: '1px solid #E6DFD3' }}
          >
            <Icon size={20} />
          </div>
        </div>

        <div className="text-[11px] font-mono font-bold tracking-[0.2em] uppercase mb-2 text-[#B45309]">
          STAGE {step.step} — {step.stage}
        </div>

        <h3 className="text-xl font-bold text-[#11141B] mb-2 leading-snug">
          {step.title}
        </h3>

        <p className="text-sm text-[#5C6470] leading-relaxed">
          {step.description}
        </p>
      </div>

      {/* Inner Illustration Canvas (Light Theme) */}
      <div
        className="relative mx-6 my-2 h-44 rounded-xl bg-[#FAF8F4] overflow-hidden flex items-center justify-center"
        style={{ border: '1px solid #EAE3D8' }}
      >
        <div className="w-full h-full p-2">{step.illustration(step.accent)}</div>
      </div>

      {/* Inline Feature Labels */}
      <div className="px-7 pt-3 pb-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        {step.tags.map((tag, i) => {
          const TagIcon = step.tagIcons[i];
          return (
            <div
              key={tag}
              className="inline-flex items-center gap-1.5 text-[#5C6470] text-xs font-medium"
            >
              <TagIcon size={12} className="text-[#F45B2A]" />
              <span>{tag}</span>
            </div>
          );
        })}
      </div>

      {/* Footer link */}
      <div
        className="p-7 pt-4 mt-auto"
        style={{ borderTop: '1px solid #EFEAE0' }}
      >
        <a
          href="#preview"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F45B2A] hover:text-[#E04D1F] transition-all duration-200 group-hover:gap-2.5"
        >
          {step.linkText}
          <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
        </a>
      </div>
    </div>
  );
}

/* ─────────── Main Section Component ─────────── */
export default function HowItWorksSection() {
  const statsRef = useRef(null);
  const [statsInView, setStatsInView] = useState(false);

  useEffect(() => {
    if (!statsRef.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setStatsInView(true);
      },
      { threshold: 0.25 }
    );
    observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="w-full bg-white text-[#11141B]">
      {/* ══════════════════════════════════════════════════════════════════════
          1. CONNECTED PROCESS
         ══════════════════════════════════════════════════════════════════════ */}
      <section
        id="how-it-works"
        className="py-24 px-5 sm:px-8 max-w-7xl mx-auto scroll-mt-24 relative z-10"
      >
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-3 text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-[#5C6470] mb-4">
            <span className="w-6 h-[2px] bg-[#F45B2A]" />
            <span>CONNECTED PROCESS</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-[#11141B] leading-tight">
            From scattered work to <br />
            <span className="text-[#F45B2A]">clear progress.</span>
          </h2>

          <p className="mt-4 text-base sm:text-lg text-[#5C6470] leading-relaxed max-w-xl mx-auto">
            FlashEra brings your everyday activities into one connected workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {STEPS.map((s) => (
            <StepCard key={s.step} step={s} />
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          2. PERFORMANCE & SCALE BANNER
         ══════════════════════════════════════════════════════════════════════ */}
      <section
        className="pb-24 pt-4 px-5 sm:px-8 max-w-7xl mx-auto relative z-10"
        ref={statsRef}
      >
        <div
          className="rounded-3xl bg-[#FAF8F4] relative overflow-hidden"
          style={{
            border: '1px solid #EAE3D8',
            boxShadow: '0 14px 40px rgba(17, 20, 27, 0.04)',
          }}
        >
          {/* Dotted Perspective Globe Graphic */}
          <div className="absolute right-0 top-0 bottom-0 w-full lg:w-1/2 opacity-40 pointer-events-none overflow-hidden flex items-center justify-end">
            <svg viewBox="0 0 500 500" className="w-[600px] h-[600px] -mr-20" fill="none">
              <circle
                cx="250"
                cy="250"
                r="200"
                stroke="#C9C0B0"
                strokeWidth="0.95"
                strokeDasharray="3 5"
                opacity="0.6"
              />
              {[-60, -40, -20, 0, 20, 40, 60].map((deg, i) => (
                <ellipse
                  key={`lon-${i}`}
                  cx="250"
                  cy="250"
                  rx={200 * Math.cos((deg * Math.PI) / 180)}
                  ry="200"
                  stroke="#C9C0B0"
                  strokeWidth="0.95"
                  strokeDasharray="3 5"
                  opacity="0.7"
                />
              ))}

              {[-60, -35, -15, 0, 15, 35, 60].map((deg, i) => (
                <ellipse
                  key={`lat-${i}`}
                  cx="250"
                  cy={250 + 190 * Math.sin((deg * Math.PI) / 180)}
                  rx={200 * Math.cos((deg * Math.PI) / 180)}
                  ry={35 * Math.cos((deg * Math.PI) / 180)}
                  stroke="#F45B2A"
                  strokeWidth="0.9"
                  strokeDasharray="4 6"
                  opacity="0.32"
                />
              ))}

              {[
                { cx: 220, cy: 190, r: 3, color: '#F45B2A' },
                { cx: 280, cy: 230, r: 3.5, color: '#F45B2A' },
                { cx: 330, cy: 180, r: 2.5, color: '#D97706' },
                { cx: 170, cy: 260, r: 3, color: '#F45B2A' },
                { cx: 240, cy: 300, r: 3, color: '#7D8593' },
              ].map((dot, i) => (
                <circle key={i} cx={dot.cx} cy={dot.cy} r={dot.r} fill={dot.color} opacity="0.45" />
              ))}
            </svg>
          </div>

          <div className="relative z-10 p-8 sm:p-12 lg:p-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-6">
                <h2 className="text-3xl sm:text-5xl font-extrabold text-[#11141B] tracking-tight leading-[1.12]">
                  Stay fast when <br />
                  <span className="text-[#F45B2A]">demand spikes</span>
                </h2>

                <p className="mt-5 text-sm sm:text-base text-[#5C6470] leading-relaxed max-w-md">
                  Your users expect speed they can feel, uptime they can trust, and reliability that holds as demand grows. The proof sits underneath every request.
                </p>
              </div>

              <div className="lg:col-span-6 grid grid-cols-2 gap-x-6 gap-y-8">
                {STATS.map((stat) => {
                  const displayVal = useCountUp(stat.value, 1500, statsInView);
                  return (
                    <div key={stat.label} className="relative pl-5 flex flex-col justify-start">
                      <div
                        className="absolute left-0 top-1 bottom-1 w-[3px] rounded-full"
                        style={{ backgroundColor: stat.color }}
                      />

                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#11141B] tracking-tight tabular-nums font-mono">
                          {typeof displayVal === 'number' ? displayVal : stat.value}
                        </span>
                        {stat.suffix && (
                          <span
                            className="text-xl sm:text-2xl font-extrabold font-mono"
                            style={{ color: stat.color }}
                          >
                            {stat.suffix}
                          </span>
                        )}
                      </div>

                      <div className="mt-1 text-xs sm:text-sm font-bold text-[#11141B]">
                        {stat.label}
                      </div>

                      <div className="text-[11px] text-[#5C6470] mt-0.5">
                        {stat.sub}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
