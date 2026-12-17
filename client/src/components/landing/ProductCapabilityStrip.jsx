import React from 'react';
import {
  CheckSquare,
  CalendarDays,
  Video,
  StickyNote,
  FileText,
  Sparkles,
} from 'lucide-react';

const CAPABILITIES = [
  { name: 'TASKS', label: 'Intelligent Sprints', icon: CheckSquare },
  { name: 'CALENDAR', label: 'Synchronized Schedule', icon: CalendarDays },
  { name: 'MEETINGS', label: 'Encrypted Video', icon: Video },
  { name: 'NOTES', label: 'Luminous Markdown', icon: StickyNote },
  { name: 'DOCUMENTS', label: 'Secure Vault', icon: FileText },
  { name: 'AI ASSISTANT', label: 'Gemini Intelligence', icon: Sparkles, highlight: true },
];

export default function ProductCapabilityStrip() {
  return (
    <section
      className="py-8 bg-white relative z-10"
      style={{
        borderTop: '1px solid #EAE3D8',
        borderBottom: '1px solid #EAE3D8',
      }}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 md:gap-14">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.name}
                className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold tracking-wide transition-colors group select-none cursor-default"
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                  style={
                    cap.highlight
                      ? {
                          backgroundColor: 'rgba(244, 91, 42, 0.12)',
                          color: '#F45B2A',
                          border: '1px solid rgba(244, 91, 42, 0.30)',
                        }
                      : {
                          backgroundColor: '#F6F3EC',
                          color: '#5C6470',
                          border: '1px solid #E6E0D6',
                        }
                  }
                >
                  <Icon size={14} />
                </div>
                <div className="flex flex-col">
                  <span className="font-mono text-[11px] sm:text-xs font-bold tracking-wider text-[#11141B]">
                    {cap.name}
                  </span>
                  <span className="text-[10px] text-[#5C6470] hidden sm:inline">
                    {cap.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
