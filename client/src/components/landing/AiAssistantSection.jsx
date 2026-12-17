import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  FileText,
  ListTodo,
} from 'lucide-react';
import FlashEraLogo from '../common/FlashEraLogo';

const PROMPT_EXAMPLES = [
  {
    id: 0,
    title: "Summarize today's tasks",
    icon: ListTodo,
    userMessage: 'Help me prepare for today',
    intro: "Here's a simple plan for your day:",
    bullets: [
      { before: '', highlight: 'Review your priority tasks', after: '' },
      { before: 'Check upcoming ', highlight: 'calendar', after: ' events' },
      { before: 'Prepare notes for your next ', highlight: 'meeting', after: '' },
    ],
  },
  {
    id: 1,
    title: 'Organize my notes',
    icon: FileText,
    userMessage: 'Structure my recent project notes',
    intro: "Here's an organized summary of your notes:",
    bullets: [
      { before: '', highlight: 'Group key takeaways', after: ' by active topic' },
      { before: 'Highlight open ', highlight: 'decisions', after: ' and blockers' },
      { before: 'Extract next ', highlight: 'follow-up items', after: ' for review' },
    ],
  },
  {
    id: 2,
    title: 'Draft a meeting agenda',
    icon: Calendar,
    userMessage: 'Create a 30-minute sync agenda',
    intro: "Here's a structured agenda for your session:",
    bullets: [
      { before: '', highlight: '00–10m: Project progress', after: ' and sprint updates' },
      { before: '10–22m: Discuss open ', highlight: 'design choices', after: '' },
      { before: '22–30m: Confirm ', highlight: 'owners & action items', after: '' },
    ],
  },
];

/**
 * Light-surface AI Workspace section recreated from Canva reference DAHeAfloL4c.
 */
export default function AiAssistantSection() {
  const [activePrompt, setActivePrompt] = useState(0);
  const [visibleBullets, setVisibleBullets] = useState(3);
  const [isGenerating, setIsGenerating] = useState(false);
  const navigate = useNavigate();

  const current = PROMPT_EXAMPLES[activePrompt];

  const handleSelectPrompt = (id) => {
    setActivePrompt(id);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisibleBullets(3);
      setIsGenerating(false);
      return;
    }

    setVisibleBullets(1);
    setIsGenerating(true);
  };

  useEffect(() => {
    if (!isGenerating) return undefined;

    const step1 = setTimeout(() => setVisibleBullets(2), 240);
    const step2 = setTimeout(() => {
      setVisibleBullets(3);
      setIsGenerating(false);
    }, 520);

    return () => {
      clearTimeout(step1);
      clearTimeout(step2);
    };
  }, [activePrompt, isGenerating]);

  return (
    <section
      id="ai-assistant"
      className="w-full bg-[#F4F1EA] text-[#11141B] py-16 sm:py-24 px-4 sm:px-8 scroll-mt-16 relative z-10"
    >
      <div className="max-w-7xl mx-auto">
        <div
          className="rounded-2xl sm:rounded-[20px] bg-white relative overflow-hidden"
          style={{
            border: '1px solid #EAE3D8',
            boxShadow: '0 20px 55px rgba(20, 18, 15, 0.05)',
          }}
        >
          <div className="p-6 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Eyebrow, Heading, Prompt Examples & CTA */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="inline-flex items-center gap-3 mb-5 w-fit">
                <span className="w-6 h-[1.5px] bg-[#F45B2A]" aria-hidden="true" />
                <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-[#5C6470]">
                  FLASHERA AI ASSISTANCE
                </span>
              </div>

              <h2 className="text-4xl sm:text-[46px] font-extrabold tracking-tight leading-[1.08] mb-5">
                <span className="text-[#11141B]">AI that works </span>
                <span className="text-[#F45B2A]">
                  where your work happens.
                </span>
              </h2>

              <p className="text-sm sm:text-[15px] text-[#5F6673] leading-relaxed max-w-md mb-8">
                Get AI assistance alongside your tasks, notes, calendar, meetings and documents—so your work stays in one focused workspace.
              </p>

              <p className="text-[11px] font-mono font-semibold uppercase tracking-[0.18em] text-[#6E7684] mb-3.5">
                TRY AN EXAMPLE PROMPT
              </p>

              <div className="space-y-3">
                {PROMPT_EXAMPLES.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePrompt === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectPrompt(item.id)}
                      aria-pressed={isActive}
                      className="w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-left transition-all duration-200 cursor-pointer"
                      style={{
                        backgroundColor: '#FFFFFF',
                        border: isActive
                          ? '1.5px solid #F45B2A'
                          : '1px solid #E6E0D6',
                        boxShadow: isActive
                          ? '0 3px 12px rgba(244, 91, 42, 0.10)'
                          : 'none',
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <Icon
                          size={17}
                          strokeWidth={1.75}
                          style={{
                            color: isActive ? '#F45B2A' : '#7D8593',
                          }}
                          className="shrink-0"
                        />
                        <span
                          className="text-sm tracking-tight"
                          style={{
                            color: isActive ? '#11141B' : '#2D333E',
                            fontWeight: isActive ? 600 : 500,
                          }}
                        >
                          {item.title}
                        </span>
                      </div>

                      <ChevronRight
                        size={16}
                        className="shrink-0 transition-transform duration-200"
                        style={{
                          color: isActive ? '#F45B2A' : '#7D8593',
                          transform: isActive ? 'translateX(2px)' : 'none',
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => navigate('/chat')}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F45B2A] hover:text-[#E04D1F] transition-colors bg-transparent border-0 p-0 cursor-pointer"
                >
                  <span>Explore AI Chat</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

            {/* Right Column: Sand Showcase Mat & White Assistant Window */}
            <div className="lg:col-span-6">
              <div
                className="rounded-2xl bg-[#F8F5EF] p-4 sm:p-7"
                style={{ border: '1px solid #EDE7DD' }}
              >
                <div
                  className="rounded-xl bg-white overflow-hidden"
                  style={{
                    border: '1px solid #E8E2D8',
                    boxShadow: '0 10px 30px rgba(17, 20, 27, 0.04)',
                  }}
                >
                  {/* Window Header */}
                  <div
                    className="flex items-center justify-between px-4 sm:px-5 py-3.5 bg-white"
                    style={{ borderBottom: '1px solid #F0ECE4' }}
                  >
                    <div className="flex items-center gap-2.5">
                      <FlashEraLogo size={20} variant="bare" />
                      <span className="text-[13px] font-bold text-[#11141B] whitespace-nowrap">
                        FlashEra Assistant
                      </span>
                    </div>

                    {/* Subtle Gold Decorative Sparkle Dots */}
                    <svg
                      width="44"
                      height="18"
                      viewBox="0 0 44 18"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <path
                        d="M18 3L19 5.5L21.5 6.5L19 7.5L18 10L17 7.5L14.5 6.5L17 5.5L18 3Z"
                        fill="#E4BE74"
                        opacity="0.7"
                      />
                      <circle cx="6" cy="12" r="1.2" fill="#D9A434" opacity="0.45" />
                      <circle cx="31" cy="13" r="1.1" fill="#F45B2A" opacity="0.35" />
                      <circle cx="39" cy="5" r="1.3" fill="#D9A434" opacity="0.55" />
                    </svg>
                  </div>

                  {/* Window Content Body */}
                  <div className="p-4 sm:p-6 bg-white">
                    {/* Status Line + Segmented Activity Bars */}
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2">
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 16 16"
                          fill="none"
                          aria-hidden="true"
                          className={isGenerating ? 'animate-spin' : ''}
                          style={{ animationDuration: '4s' }}
                        >
                          <path
                            d="M8 1.5L9.4 6.6L14.5 8L9.4 9.4L8 14.5L6.6 9.4L1.5 8L6.6 6.6L8 1.5Z"
                            fill="#F45B2A"
                          />
                        </svg>
                        <span className="text-xs font-medium text-[#2D333E]">
                          {isGenerating ? 'Generating response...' : 'Generating a response'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5" aria-hidden="true">
                        <span className="w-4 h-[2px] rounded-full bg-[#F45B2A]" />
                        <span className="w-3.5 h-[2px] rounded-full bg-[#F45B2A]/80" />
                        <span className="w-3 h-[2px] rounded-full bg-[#F45B2A]/60" />
                        <span className="w-2 h-[2px] rounded-full bg-[#F45B2A]/35" />
                      </div>
                    </div>

                    {/* Right-aligned User Message Pill */}
                    <div className="flex justify-end pb-4">
                      <div
                        className="rounded-lg bg-[#EFECE6] px-4 py-2 text-xs font-medium text-[#232833]"
                        style={{ border: '1px solid #E5DFD5' }}
                      >
                        {current.userMessage}
                      </div>
                    </div>

                    {/* Response Section */}
                    <div
                      className="pt-4"
                      style={{ borderTop: '1px solid #F2EDE4' }}
                    >
                      <div className="text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-[#7D8593] mb-2.5">
                        ILLUSTRATIVE AI RESPONSE
                      </div>

                      <p className="text-[13px] sm:text-sm font-medium text-[#1F242E] mb-3">
                        {current.intro}
                      </p>

                      <ul className="space-y-2 m-0 p-0 list-none">
                        {current.bullets.slice(0, visibleBullets).map((line, idx) => {
                          const isLastVisible = idx === visibleBullets - 1;
                          return (
                            <li
                              key={`${current.id}-${idx}`}
                              className="flex items-baseline gap-2.5 text-[13px] sm:text-sm text-[#232833] leading-snug"
                            >
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full bg-[#C89D54] shrink-0 translate-y-[-1px]"
                              />
                              <span>
                                {line.before}
                                <span className="font-medium text-[#F45B2A]">
                                  {line.highlight}
                                </span>
                                {line.after}
                                {isLastVisible && (
                                  <span
                                    aria-hidden="true"
                                    className="inline-block w-[1.5px] h-3.5 bg-[#F45B2A] align-middle ml-0.5 animate-pulse"
                                  />
                                )}
                              </span>
                            </li>
                          );
                        })}
                      </ul>

                      {/* Three Subtle Rose Typing Indicator Dots */}
                      <div className="flex items-center gap-1.5 mt-3.5" aria-hidden="true">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F4A68D]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F7C5B4]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FBE0D7]" />
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Bar */}
                  <div
                    className="px-4 sm:px-5 py-3 bg-[#FAF8F4] flex items-center justify-between text-[11px] gap-3"
                    style={{ borderTop: '1px solid #EFEAE0' }}
                  >
                    <span className="text-[#6E7684]">
                      AI assistance in your workspace
                    </span>

                    <button
                      type="button"
                      onClick={() => navigate('/register')}
                      className="inline-flex items-center gap-1 font-semibold text-[#F45B2A] hover:text-[#E04D1F] transition-colors bg-transparent border-0 p-0 cursor-pointer shrink-0"
                    >
                      <span>Explore in FlashEra</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
