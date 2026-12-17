import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Video, 
  StickyNote, 
  FileText, 
  Sparkles, 
  Lock, 
  CheckCircle2, 
  Clock, 
  Copy, 
  Pin,
  Palette,
  Check,
  ExternalLink,
  Plus
} from 'lucide-react';

export default function LiveWorkspacePreview() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [completedTasks, setCompletedTasks] = useState([true, false, false]);
  const [selectedNoteTheme, setSelectedNoteTheme] = useState('indigo');

  const toggleTask = (index) => {
    setCompletedTasks((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'notes', label: 'Notes', icon: StickyNote },
    { id: 'meetings', label: 'Meetings', icon: Video },
    { id: 'documents', label: 'Documents', icon: FileText },
  ];

  // Curated glass themes for the Notes showcase
  const noteThemes = {
    indigo: {
      name: 'Midnight Indigo',
      bg: 'rgba(23, 26, 56, 0.72)',
      border: 'rgba(145, 150, 255, 0.38)',
      glow: 'rgba(107, 114, 255, 0.28)',
      accent: '#9196FF',
      textPrimary: '#F5F5FF',
      textSecondary: '#C8CBEB',
      tagBg: 'rgba(145, 150, 255, 0.16)',
    },
    violet: {
      name: 'Violet Nebula',
      bg: 'rgba(40, 30, 60, 0.72)',
      border: 'rgba(183, 139, 255, 0.42)',
      glow: 'rgba(154, 102, 255, 0.30)',
      accent: '#B78BFF',
      textPrimary: '#FFF8FF',
      textSecondary: '#DDCFF0',
      tagBg: 'rgba(183, 139, 255, 0.16)',
    },
    emerald: {
      name: 'Emerald Night',
      bg: 'rgba(20, 44, 38, 0.72)',
      border: 'rgba(100, 220, 173, 0.36)',
      glow: 'rgba(54, 190, 137, 0.26)',
      accent: '#64DCAD',
      textPrimary: '#F2FFF8',
      textSecondary: '#C4E5D5',
      tagBg: 'rgba(100, 220, 173, 0.16)',
    },
    amber: {
      name: 'Amber Gold',
      bg: 'rgba(53, 42, 24, 0.72)',
      border: 'rgba(255, 194, 71, 0.40)',
      glow: 'rgba(255, 183, 3, 0.26)',
      accent: '#FFC247',
      textPrimary: '#FFFDF5',
      textSecondary: '#EFE2C6',
      tagBg: 'rgba(255, 194, 71, 0.16)',
    },
  };

  const currentTheme = noteThemes[selectedNoteTheme] || noteThemes.indigo;

  return (
    <div className="relative w-full max-w-5xl mx-auto">
      {/* ── Matte Browser Container (Canva Palette) ──────────────────────────── */}
      <div 
        className="relative rounded-2xl overflow-hidden transition-all duration-300"
        style={{
          backgroundColor: '#11141B',
          border: '1px solid #303640',
          boxShadow: '0 24px 60px -15px rgba(0, 0, 0, 0.75)',
        }}
      >
        {/* Browser Top Chrome / Titlebar */}
        <div 
          className="h-11 px-4 flex items-center justify-between border-b select-none"
          style={{
            backgroundColor: '#0D1016',
            borderColor: '#262B35',
          }}
        >
          {/* Traffic lights */}
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E]/60 inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]/60 inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29]/60 inline-block" />
          </div>

          {/* URL Display */}
          <div 
            className="flex items-center gap-2 px-3 py-1 rounded-lg text-xs font-mono"
            style={{
              backgroundColor: '#161A21',
              border: '1px solid #303640',
              color: '#8E96A3',
            }}
          >
            <Lock size={12} className="text-[#F45B2A]" />
            <span className="text-[#F4F1EA] font-medium">flashera.app</span>
            <span className="text-[#8E96A3]">/{activeTab}</span>
          </div>

          {/* Live Status indicator */}
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
            <span className="text-[11px] font-semibold text-[#8E96A3] hidden sm:inline tracking-wider">LIVE PREVIEW</span>
          </div>
        </div>

        {/* Tab Switcher Navigation */}
        <div 
          className="px-4 py-2.5 border-b flex items-center justify-between gap-2 overflow-x-auto scrollbar-none"
          style={{ 
            backgroundColor: '#13171C', 
            borderColor: '#262B35' 
          }}
        >
          <div className="flex items-center gap-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#F45B2A] text-[#0D1016] font-bold'
                      : 'text-[#8E96A3] hover:text-[#F4F1EA] hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-2 text-xs font-mono text-[#8E96A3]">
            <span>Active Sprint:</span>
            <span className="text-[#D9A434] font-semibold">Q4 Core Release</span>
          </div>
        </div>

        {/* Workspace Canvas / Tab Content Area */}
        <div 
          className="p-5 sm:p-7 min-h-[400px] relative overflow-hidden"
          style={{
            background: '#0D1016',
          }}
        >
          {/* ── TAB 1: DASHBOARD ── */}
          {activeTab === 'dashboard' && (
            <div className="space-y-5 animate-fade-in relative z-10">
              {/* Top Greeting & AI Summary Card */}
              <div 
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-xl transition-all relative overflow-hidden"
                style={{
                  backgroundColor: '#161A21',
                  border: '1px solid #303640',
                }}
              >
                <div>
                  <h4 className="text-base font-bold text-[#F4F1EA] flex items-center gap-2">
                    Good afternoon, Alex
                    <span className="w-2 h-2 rounded-full bg-[#F45B2A]" />
                  </h4>
                  <p className="text-xs text-[#8E96A3] mt-0.5">3 tasks pending today • 1 meeting scheduled</p>
                </div>
                {/* AI Insight highlight */}
                <div 
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs"
                  style={{
                    backgroundColor: '#11141B',
                    border: '1px solid #303640',
                    color: '#D9A434',
                  }}
                >
                  <Sparkles size={14} className="text-[#F45B2A] shrink-0" />
                  <span className="font-medium">AI Insight: "Prioritize client proposal before 3:00 PM."</span>
                </div>
              </div>

              {/* Grid: Priorities vs Upcoming Meeting */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Priorities Card */}
                <div 
                  className="md:col-span-7 p-5 rounded-xl flex flex-col justify-between transition-all relative overflow-hidden"
                  style={{
                    backgroundColor: '#161A21',
                    border: '1px solid #303640',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#F4F1EA] flex items-center gap-2">
                        <CheckSquare size={14} className="text-[#F45B2A]" /> Today's Priorities
                      </span>
                      <span className="text-[11px] font-mono text-[#8E96A3]">
                        {completedTasks.filter(Boolean).length}/3 completed
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        { title: 'Finalize enterprise project proposal', priority: 'HIGH' },
                        { title: 'Review design updates with frontend team', priority: 'MEDIUM' },
                        { title: 'Prepare sprint retrospective meeting notes', priority: 'LOW' }
                      ].map((t, idx) => (
                        <div
                          key={t.title}
                          onClick={() => toggleTask(idx)}
                          className="flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer select-none group"
                          style={{
                            backgroundColor: '#11141B',
                            border: '1px solid #262B35',
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <span 
                              className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                                completedTasks[idx] 
                                  ? 'bg-[#22C55E] border-[#22C55E] text-white' 
                                  : 'border-[#303640] group-hover:border-[#F45B2A]'
                              }`}
                            >
                              {completedTasks[idx] && <CheckCircle2 size={12} strokeWidth={3} />}
                            </span>
                            <span className={`text-xs transition-colors ${completedTasks[idx] ? 'line-through text-[#626873]' : 'text-[#F4F1EA] group-hover:text-white'}`}>
                              {t.title}
                            </span>
                          </div>
                          <span className={`text-[10px] font-mono font-bold tracking-wider ${
                            t.priority === 'HIGH' ? 'text-[#F45B2A]' :
                            t.priority === 'MEDIUM' ? 'text-[#D9A434]' :
                            'text-[#8E96A3]'
                          }`}>
                            {t.priority}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Upcoming Meeting Card */}
                <div 
                  className="md:col-span-5 p-5 rounded-xl flex flex-col justify-between transition-all relative overflow-hidden"
                  style={{
                    backgroundColor: '#161A21',
                    border: '1px solid #303640',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#F4F1EA] flex items-center gap-2">
                        <Video size={14} className="text-[#F45B2A]" /> Next Meeting
                      </span>
                      <span className="text-[11px] font-medium text-[#D9A434]">
                        Starts in 25 min
                      </span>
                    </div>

                    <div 
                      className="p-4 rounded-xl"
                      style={{
                        backgroundColor: '#11141B',
                        border: '1px solid #262B35',
                      }}
                    >
                      <h5 className="text-sm font-bold text-[#F4F1EA]">Product Architecture Review</h5>
                      <div className="flex items-center gap-2 text-xs text-[#8E96A3] mt-1.5">
                        <Clock size={12} />
                        <span>3:00 PM – 3:45 PM</span>
                      </div>
                      <div className="mt-3.5 text-[11px] font-mono text-[#8E96A3] bg-[#0D1016] px-2.5 py-1.5 rounded-lg border border-[#262B35] flex items-center justify-between">
                        <span>Room: fe-arch-9921</span>
                        <Copy size={12} className="text-[#8E96A3] hover:text-[#F4F1EA] cursor-pointer" />
                      </div>
                    </div>
                  </div>

                  <button 
                    className="mt-4 w-full py-2.5 rounded-xl bg-[#F45B2A] hover:bg-[#FF6B3D] text-[#0D1016] text-xs font-bold border-0 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Video size={14} />
                    <span>Join Room</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 2: NOTES WITH GLASS THEMES ── */}
          {activeTab === 'notes' && (
            <div className="space-y-4 animate-fade-in relative z-10">
              {/* Header with Theme Switcher Pills */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <StickyNote size={15} className="text-[#FF3E00]" />
                    Luminous Glass Note Themes
                  </h4>
                  <p className="text-xs text-[#94A3B8]">Select a theme to preview translucent surfaces & luminous borders</p>
                </div>

                <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10 backdrop-blur-md">
                  {Object.entries(noteThemes).map(([key, theme]) => {
                    const isSelected = selectedNoteTheme === key;
                    return (
                      <button
                        key={key}
                        onClick={() => setSelectedNoteTheme(key)}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-white/15 text-white border border-white/20 shadow-sm' 
                            : 'border-0 text-[#858A96] hover:text-white'
                        }`}
                      >
                        <span 
                          className="w-2.5 h-2.5 rounded-full" 
                          style={{ backgroundColor: theme.accent, boxShadow: `0 0 8px ${theme.accent}` }}
                        />
                        <span className="hidden sm:inline">{theme.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Glassmorphic Note Cards in Curated Themes */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Active Selected Theme Card */}
                <div 
                  className="p-5 rounded-2xl backdrop-blur-2xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                  style={{
                    backgroundColor: currentTheme.bg,
                    border: `1px solid ${currentTheme.border}`,
                    boxShadow: `inset 0 1px 1px 0 rgba(255, 255, 255, 0.2), 0 15px 35px -5px rgba(0, 0, 0, 0.5), 0 0 30px ${currentTheme.glow}`,
                  }}
                >
                  <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
                  
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span 
                        className="text-[11px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: currentTheme.tagBg,
                          borderColor: currentTheme.border,
                          color: currentTheme.accent,
                        }}
                      >
                        {currentTheme.name}
                      </span>
                      <Pin size={14} className="text-[#FF3E00]" />
                    </div>

                    <h5 
                      className="text-sm font-bold mb-1.5"
                      style={{ color: currentTheme.textPrimary }}
                    >
                      Architecture & State Model
                    </h5>
                    <p 
                      className="text-xs leading-relaxed line-clamp-3"
                      style={{ color: currentTheme.textSecondary }}
                    >
                      Distributed WebSocket mesh with optimistic updates, local-first cache, and end-to-end encryption.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t flex items-center justify-between text-[11px]" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <span style={{ color: currentTheme.textSecondary }}>Updated 2m ago</span>
                    <span 
                      className="px-2 py-0.5 rounded text-[10px] font-bold"
                      style={{ backgroundColor: currentTheme.tagBg, color: currentTheme.accent }}
                    >
                      #Core
                    </span>
                  </div>
                </div>

                {/* Card 2: Violet Nebula */}
                <div 
                  className="p-5 rounded-2xl backdrop-blur-2xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                  style={{
                    backgroundColor: noteThemes.violet.bg,
                    border: `1px solid ${noteThemes.violet.border}`,
                    boxShadow: `inset 0 1px 1px 0 rgba(255, 255, 255, 0.18), 0 15px 35px -5px rgba(0, 0, 0, 0.5), 0 0 25px ${noteThemes.violet.glow}`,
                  }}
                >
                  <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span 
                        className="text-[11px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: noteThemes.violet.tagBg,
                          borderColor: noteThemes.violet.border,
                          color: noteThemes.violet.accent,
                        }}
                      >
                        Violet Nebula
                      </span>
                      <Pin size={14} className="text-white/40" />
                    </div>

                    <h5 
                      className="text-sm font-bold mb-1.5"
                      style={{ color: noteThemes.violet.textPrimary }}
                    >
                      AI Synthesis & Prompts
                    </h5>
                    <p 
                      className="text-xs leading-relaxed line-clamp-3"
                      style={{ color: noteThemes.violet.textSecondary }}
                    >
                      Context injection pipeline for Gemini 2.0 Flash to extract actionable tasks directly from unstructured transcripts.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t flex items-center justify-between text-[11px]" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <span style={{ color: noteThemes.violet.textSecondary }}>Updated 1h ago</span>
                    <span 
                      className="px-2 py-0.5 rounded text-[10px] font-bold"
                      style={{ backgroundColor: noteThemes.violet.tagBg, color: noteThemes.violet.accent }}
                    >
                      #AI
                    </span>
                  </div>
                </div>

                {/* Card 3: Amber Gold */}
                <div 
                  className="p-5 rounded-2xl backdrop-blur-2xl transition-all duration-300 flex flex-col justify-between group relative overflow-hidden"
                  style={{
                    backgroundColor: noteThemes.amber.bg,
                    border: `1px solid ${noteThemes.amber.border}`,
                    boxShadow: `inset 0 1px 1px 0 rgba(255, 255, 255, 0.18), 0 15px 35px -5px rgba(0, 0, 0, 0.5), 0 0 25px ${noteThemes.amber.glow}`,
                  }}
                >
                  <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span 
                        className="text-[11px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border"
                        style={{
                          backgroundColor: noteThemes.amber.tagBg,
                          borderColor: noteThemes.amber.border,
                          color: noteThemes.amber.accent,
                        }}
                      >
                        Amber Gold
                      </span>
                      <Pin size={14} className="text-white/40" />
                    </div>

                    <h5 
                      className="text-sm font-bold mb-1.5"
                      style={{ color: noteThemes.amber.textPrimary }}
                    >
                      Sprint Deliverables Checklist
                    </h5>
                    <p 
                      className="text-xs leading-relaxed line-clamp-3"
                      style={{ color: noteThemes.amber.textSecondary }}
                    >
                      Landing page sequence, WebRTC room negotiation, responsive glassmorphic cards, and automated tests.
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t flex items-center justify-between text-[11px]" style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}>
                    <span style={{ color: noteThemes.amber.textSecondary }}>Updated 4h ago</span>
                    <span 
                      className="px-2 py-0.5 rounded text-[10px] font-bold"
                      style={{ backgroundColor: noteThemes.amber.tagBg, color: noteThemes.amber.accent }}
                    >
                      #Sprint
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 3: TASKS (Glassmorphic) ── */}
          {activeTab === 'tasks' && (
            <div className="space-y-4 animate-fade-in relative z-10">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">Sprint Backlog & Active Board</h4>
                <span className="text-xs font-mono text-[#FF3E00] flex items-center gap-1">
                  <Plus size={13} /> Add New Task
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div 
                  className="p-4 rounded-2xl backdrop-blur-xl"
                  style={{
                    backgroundColor: 'rgba(21, 26, 40, 0.65)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div className="text-xs font-bold text-[#858A96] mb-3 uppercase tracking-wider">TODO (2)</div>
                  <div className="space-y-2">
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] text-xs text-white">
                      Document WebSocket latency benchmarks
                    </div>
                    <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] text-xs text-white">
                      Update dark glassmorphic token colors
                    </div>
                  </div>
                </div>

                <div 
                  className="p-4 rounded-2xl backdrop-blur-xl"
                  style={{
                    backgroundColor: 'rgba(21, 26, 40, 0.65)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div className="text-xs font-bold text-[#FFC247] mb-3 uppercase tracking-wider">IN PROGRESS (1)</div>
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-[#FF3E00]/40 text-xs text-white shadow-[0_0_15px_rgba(255,62,0,0.15)]">
                    Implement scroll-driven canvas sequence
                  </div>
                </div>

                <div 
                  className="p-4 rounded-2xl backdrop-blur-xl"
                  style={{
                    backgroundColor: 'rgba(21, 26, 40, 0.65)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                  }}
                >
                  <div className="text-xs font-bold text-[#22C55E] mb-3 uppercase tracking-wider">DONE (4)</div>
                  <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.05] text-xs text-[#858A96] line-through">
                    Zero-latency P2P mesh setup
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 4: MEETINGS (Glassmorphic) ── */}
          {activeTab === 'meetings' && (
            <div className="space-y-4 animate-fade-in relative z-10">
              <div 
                className="p-4 sm:p-5 rounded-2xl backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{
                  backgroundColor: 'rgba(21, 26, 40, 0.65)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                }}
              >
                <div>
                  <h4 className="text-sm font-bold text-white">Instant Encrypted Video Room</h4>
                  <p className="text-xs text-[#94A3B8]">P2P direct connection, no participant limits, screen sharing ready.</p>
                </div>
                <button 
                  className="px-4 py-2 rounded-xl bg-[#F45B2A] hover:bg-[#FF6B3D] text-[#0D1016] text-xs font-bold border-0 cursor-pointer transition-colors"
                >
                  Start New Call
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div 
                  className="p-4 rounded-xl backdrop-blur-md flex items-center justify-between"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div>
                    <div className="text-xs font-bold text-white">Weekly Leadership Sync</div>
                    <div className="text-[11px] text-[#858A96]">Daily at 10:00 AM • 4 members</div>
                  </div>
                  <span className="text-xs text-[#F45B2A] font-bold cursor-pointer">Join</span>
                </div>

                <div 
                  className="p-4 rounded-xl backdrop-blur-md flex items-center justify-between"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div>
                    <div className="text-xs font-bold text-white">Sprint Demo & Feedback</div>
                    <div className="text-[11px] text-[#858A96]">Friday at 4:00 PM • All hands</div>
                  </div>
                  <span className="text-xs text-[#858A96] font-bold">Upcoming</span>
                </div>
              </div>
            </div>
          )}

          {/* ── TAB 5: DOCUMENTS (Glassmorphic) ── */}
          {activeTab === 'documents' && (
            <div className="space-y-4 animate-fade-in relative z-10">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider">Workspace Vault</h4>
                <span className="text-xs font-mono text-[#858A96]">3 Recent Files</span>
              </div>
              <div className="space-y-2.5">
                {[
                  { name: 'System_Architecture_2026.pdf', meta: '3.4 MB • Analyzed with Gemini AI', tag: 'AI Extracted' },
                  { name: 'Q4_Product_Roadmap.md', meta: 'Markdown Note • Auto-synced', tag: 'Synced' },
                  { name: 'User_Research_Interviews.docx', meta: '1.2 MB • 8 key quotes identified', tag: 'Summary Ready' },
                ].map((doc) => (
                  <div 
                    key={doc.name} 
                    className="flex items-center justify-between p-3.5 rounded-xl backdrop-blur-md transition-all hover:border-white/20"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.05)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#FF3E00]/15 border border-[#FF3E00]/30 flex items-center justify-center text-[#FF3E00]">
                        <FileText size={16} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white">{doc.name}</div>
                        <div className="text-[11px] text-[#858A96]">{doc.meta}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold text-[#22C55E] bg-[#22C55E]/15 border border-[#22C55E]/30 px-2 py-0.5 rounded-md">
                      {doc.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}