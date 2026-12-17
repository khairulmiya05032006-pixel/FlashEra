import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Sparkles, 
  Video, 
  FileText, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  ArrowRight,
  Send,
  Zap,
  Lock,
  Plus
} from 'lucide-react';
import FlashEraLogo from '../common/FlashEraLogo';

export default function ProductBrowserMockup() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [completedTask, setCompletedTask] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      sender: 'user',
      text: 'Draft an executive summary of our Q4 product roadmap.',
    },
    {
      sender: 'ai',
      text: '⚡ **FlashEra Intelligence Analysis**:\n\n• **Core Milestone**: Launching Multimodal Video Rooms & Real-time Canvas.\n• **Performance Target**: Sub-50ms sync latency across distributed nodes.\n• **Timeline**: Beta rollout scheduled for Nov 15th with automated QA verification.',
    },
  ]);

  const handleSendAi = (e) => {
    e?.preventDefault();
    if (!aiQuery.trim()) return;
    const q = aiQuery.trim();
    setAiQuery('');
    setChatMessages((prev) => [
      ...prev,
      { sender: 'user', text: q },
      { 
        sender: 'ai', 
        text: `⚡ **FlashEra Assistant**: Analyzed "${q}". Tasks prioritized, calendar blocks synchronized, and meeting briefing ready.` 
      }
    ]);
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto">
      {/* ── Radiant Orange Ambient Glow Backdrop ─────────────────────── */}
      <div 
        className="absolute -inset-1 sm:-inset-2 rounded-3xl opacity-40 blur-2xl pointer-events-none transition-all duration-500"
        style={{
          background: 'radial-gradient(ellipse at top, #FF3E00 0%, rgba(255, 62, 0, 0.25) 45%, transparent 70%)',
        }}
      />

      {/* ── Browser Window Container ─────────────────────────────────── */}
      <div 
        className="relative rounded-2xl overflow-hidden shadow-2xl transition-all duration-300"
        style={{
          backgroundColor: '#0F131C',
          border: '1px solid #2C313C',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px rgba(255, 62, 0, 0.15)',
        }}
      >
        {/* Browser Top Chrome / Titlebar */}
        <div 
          className="h-11 px-4 flex items-center justify-between border-b select-none"
          style={{
            backgroundColor: '#0A0E17',
            borderColor: '#232833',
          }}
        >
          {/* Traffic lights */}
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-[#E0443E]/50 inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-[#DEA123]/50 inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-[#1AAB29]/50 inline-block" />
          </div>

          {/* URL Pill */}
          <div 
            className="flex items-center gap-2 px-3 py-1 rounded-md text-xs font-mono"
            style={{
              backgroundColor: '#141923',
              border: '1px solid #282E3D',
              color: '#A4A3AC',
            }}
          >
            <Lock size={12} className="text-[#FF3E00]" />
            <span className="text-[#F7F8FA] font-medium">flashera.app</span>
            <span className="text-[#73737B]">/workspace</span>
          </div>

          {/* User status */}
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
            <span className="text-[11px] font-medium text-[#73737B] hidden sm:inline">LIVE</span>
          </div>
        </div>

        {/* Browser App Subheader / Interactive Tabs */}
        <div 
          className="px-4 sm:px-6 py-2.5 flex items-center justify-between border-b overflow-x-auto gap-3"
          style={{
            backgroundColor: '#121722',
            borderColor: '#232833',
          }}
        >
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border-none cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-[#FF3E00] text-white shadow-sm'
                  : 'bg-transparent text-[#A4A3AC] hover:text-white hover:bg-[#1C2230]'
              }`}
            >
              <LayoutDashboard size={14} />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border-none cursor-pointer ${
                activeTab === 'ai'
                  ? 'bg-[#FF3E00] text-white shadow-sm'
                  : 'bg-transparent text-[#A4A3AC] hover:text-white hover:bg-[#1C2230]'
              }`}
            >
              <Sparkles size={14} />
              <span>AI Assistant</span>
            </button>

            <button
              onClick={() => setActiveTab('meetings')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border-none cursor-pointer ${
                activeTab === 'meetings'
                  ? 'bg-[#FF3E00] text-white shadow-sm'
                  : 'bg-transparent text-[#A4A3AC] hover:text-white hover:bg-[#1C2230]'
              }`}
            >
              <Video size={14} />
              <span>Meetings</span>
            </button>

            <button
              onClick={() => setActiveTab('documents')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border-none cursor-pointer ${
                activeTab === 'documents'
                  ? 'bg-[#FF3E00] text-white shadow-sm'
                  : 'bg-transparent text-[#A4A3AC] hover:text-white hover:bg-[#1C2230]'
              }`}
            >
              <FileText size={14} />
              <span>Documents</span>
            </button>
          </div>

          <span className="text-[11px] text-[#73737B] font-mono hidden md:inline">
            Interactive Live Sandbox
          </span>
        </div>

        {/* ── Mockup Content Area ─────────────────────────────────────── */}
        <div className="p-4 sm:p-6 min-h-[380px] bg-[#0A0E17]">
          {/* TAB 1: DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-5 animate-fadeIn">
              {/* Stat Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-[#141921] border border-[#2C313C]">
                  <div className="text-xs text-[#A4A3AC] font-medium">Pending Tasks</div>
                  <div className="text-xl sm:text-2xl font-bold text-[#F7F8FA] mt-1 flex items-center justify-between">
                    <span>{completedTask ? '3' : '4'}</span>
                    <span className="text-[10px] font-semibold text-[#FF3E00] bg-[#FF3E00]/10 px-2 py-0.5 rounded">High</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141921] border border-[#2C313C]">
                  <div className="text-xs text-[#A4A3AC] font-medium">Sync Meetings</div>
                  <div className="text-xl sm:text-2xl font-bold text-[#F7F8FA] mt-1 flex items-center justify-between">
                    <span>2</span>
                    <span className="text-[10px] font-semibold text-[#22C55E] bg-[#22C55E]/10 px-2 py-0.5 rounded">Today</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141921] border border-[#2C313C]">
                  <div className="text-xs text-[#A4A3AC] font-medium">AI Insights</div>
                  <div className="text-xl sm:text-2xl font-bold text-[#F7F8FA] mt-1 flex items-center justify-between">
                    <span>18</span>
                    <span className="text-[10px] font-semibold text-[#38BDF8] bg-[#38BDF8]/10 px-2 py-0.5 rounded">Auto</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141921] border border-[#2C313C]">
                  <div className="text-xs text-[#A4A3AC] font-medium">Workspace Speed</div>
                  <div className="text-xl sm:text-2xl font-bold text-[#FF3E00] mt-1 flex items-center justify-between">
                    <span>⚡ 99.8%</span>
                    <span className="text-[10px] font-semibold text-[#FF3E00] bg-[#FF3E00]/10 px-2 py-0.5 rounded">Fast</span>
                  </div>
                </div>
              </div>

              {/* Two Column Layout: Priorities + Calendar Event */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Tasks List */}
                <div className="md:col-span-2 p-4 rounded-xl bg-[#141921] border border-[#2C313C]">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-bold text-[#F7F8FA]">Today's High Priorities</h4>
                    <span className="text-xs text-[#FF3E00] font-medium">Interactive • Click task</span>
                  </div>

                  <div className="space-y-2.5">
                    <div 
                      onClick={() => setCompletedTask(!completedTask)}
                      className="p-3 rounded-lg bg-[#1C2230] border border-[#2C313C] flex items-center justify-between gap-3 cursor-pointer hover:border-[#FF3E00]/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {completedTask ? (
                          <CheckCircle2 size={18} className="text-[#22C55E] shrink-0" />
                        ) : (
                          <Circle size={18} className="text-[#FF3E00] shrink-0" />
                        )}
                        <span className={`text-xs font-medium truncate ${completedTask ? 'line-through text-[#73737B]' : 'text-[#F7F8FA]'}`}>
                          Finalize multimodal Gemini integration
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-500/15 text-red-400 shrink-0">
                        URGENT
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-[#1C2230] border border-[#2C313C] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Circle size={18} className="text-[#73737B] shrink-0" />
                        <span className="text-xs font-medium text-[#F7F8FA] truncate">
                          Deploy peer-to-peer WebRTC video mesh
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-orange-500/15 text-orange-400 shrink-0">
                        IN PROGRESS
                      </span>
                    </div>

                    <div className="p-3 rounded-lg bg-[#1C2230] border border-[#2C313C] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Circle size={18} className="text-[#73737B] shrink-0" />
                        <span className="text-xs font-medium text-[#F7F8FA] truncate">
                          Review encrypted notes vault architecture
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 shrink-0">
                        NORMAL
                      </span>
                    </div>
                  </div>
                </div>

                {/* Calendar Callout */}
                <div className="p-4 rounded-xl bg-[#141921] border border-[#2C313C] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-bold text-[#F7F8FA]">Next Video Call</h4>
                      <Calendar size={15} className="text-[#FF3E00]" />
                    </div>
                    <div className="p-3 rounded-lg bg-[#1C2230] border border-[#2C313C]">
                      <div className="text-xs font-bold text-[#F7F8FA]">Architecture Review</div>
                      <div className="text-[11px] text-[#A4A3AC] mt-1">Starting in 15 mins • 4 joined</div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <span className="text-[10px] font-mono bg-[#FF3E00]/15 text-[#FF3E00] px-2 py-0.5 rounded font-bold">
                          #fe-948a
                        </span>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setActiveTab('meetings')}
                    className="w-full mt-3 py-2 rounded-lg bg-[#FF3E00] hover:bg-[#FF3500] text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border-none cursor-pointer"
                  >
                    <span>Join Room</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AI ASSISTANT VIEW */}
          {activeTab === 'ai' && (
            <div className="flex flex-col h-[340px] justify-between animate-fadeIn">
              <div className="space-y-3 overflow-y-auto pr-1">
                {chatMessages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender === 'ai' && (
                      <div className="w-7 h-7 rounded-lg bg-[#FF3E00]/15 flex items-center justify-center shrink-0 text-[#FF3E00]">
                        <Zap size={15} />
                      </div>
                    )}
                    <div 
                      className={`max-w-[85%] sm:max-w-[75%] p-3 rounded-xl text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#FF3E00] text-white font-medium'
                          : 'bg-[#1C2230] border border-[#2C313C] text-[#F7F8FA]'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendAi} className="mt-3 flex items-center gap-2">
                <input 
                  type="text"
                  placeholder="Ask FlashEra AI to summarize, draft, or coordinate..."
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  className="flex-1 bg-[#141921] border border-[#2C313C] focus:border-[#FF3E00] text-xs text-[#F7F8FA] placeholder-[#73737B] rounded-xl px-3.5 py-2.5 outline-none transition-colors"
                />
                <button
                  type="submit"
                  disabled={!aiQuery.trim()}
                  className="bg-[#FF3E00] hover:bg-[#FF3500] disabled:opacity-40 text-white p-2.5 rounded-xl border-none cursor-pointer transition-colors"
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: VIDEO MEETINGS VIEW */}
          {activeTab === 'meetings' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="p-4 rounded-xl bg-[#141921] border border-[#2C313C] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-[#F7F8FA]">Instant Peer-to-Peer Calls</h4>
                  <p className="text-xs text-[#A4A3AC] mt-0.5">Encrypted WebRTC rooms with zero plugins required.</p>
                </div>
                <div className="flex items-center gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value="fe-instant-9421" 
                    className="bg-[#1C2230] border border-[#2C313C] text-[#FF3E00] font-mono text-xs px-3 py-1.5 rounded-lg select-all"
                  />
                  <button className="bg-[#FF3E00] text-white px-3.5 py-1.5 rounded-lg text-xs font-bold border-none cursor-pointer">
                    Join Call
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#141921] border border-[#2C313C]">
                  <div className="text-xs font-bold text-[#F7F8FA]">Weekly Sprint Review</div>
                  <div className="text-[11px] text-[#A4A3AC] mt-0.5">Today at 4:30 PM • 6 team members</div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[10px] text-[#22C55E] bg-[#22C55E]/10 px-2 py-0.5 rounded font-semibold">Ready</span>
                    <button className="text-xs text-[#FF3E00] font-semibold bg-transparent border-none cursor-pointer">Start</button>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141921] border border-[#2C313C]">
                  <div className="text-xs font-bold text-[#F7F8FA]">Product Sync: Design Team</div>
                  <div className="text-[11px] text-[#A4A3AC] mt-0.5">Tomorrow at 10:00 AM • Room code generated</div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[10px] text-[#A4A3AC] bg-[#1C2230] px-2 py-0.5 rounded font-semibold">Scheduled</span>
                    <button className="text-xs text-[#FF3E00] font-semibold bg-transparent border-none cursor-pointer">Copy Link</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DOCUMENTS VIEW */}
          {activeTab === 'documents' && (
            <div className="space-y-3 animate-fadeIn">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-[#F7F8FA]">Recent Workspace Assets</h4>
                <span className="text-xs text-[#A4A3AC]">Automated AI Summaries enabled</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-[#141921] border border-[#2C313C] hover:border-[#FF3E00]/50 transition-colors cursor-pointer">
                  <div className="text-xs font-bold text-[#F7F8FA] truncate">Q4_Roadmap_V3.pdf</div>
                  <div className="text-[11px] text-[#A4A3AC] mt-1">2.4 MB • PDF Document</div>
                  <div className="mt-2 text-[10px] font-semibold text-[#FF3E00] bg-[#FF3E00]/10 px-2 py-0.5 rounded inline-block">
                    ⚡ Summarized by AI
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141921] border border-[#2C313C] hover:border-[#FF3E00]/50 transition-colors cursor-pointer">
                  <div className="text-xs font-bold text-[#F7F8FA] truncate">Sprint_Velocity_Metrics.xlsx</div>
                  <div className="text-[11px] text-[#A4A3AC] mt-1">840 KB • Spreadsheet</div>
                  <div className="mt-2 text-[10px] font-semibold text-[#22C55E] bg-[#22C55E]/10 px-2 py-0.5 rounded inline-block">
                    ✓ Clean Data
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#141921] border border-[#2C313C] hover:border-[#FF3E00]/50 transition-colors cursor-pointer">
                  <div className="text-xs font-bold text-[#F7F8FA] truncate">UI_Design_Tokens_2026.png</div>
                  <div className="text-[11px] text-[#A4A3AC] mt-1">4.1 MB • Image Asset</div>
                  <div className="mt-2 text-[10px] font-semibold text-[#38BDF8] bg-[#38BDF8]/10 px-2 py-0.5 rounded inline-block">
                    HD Preview
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
