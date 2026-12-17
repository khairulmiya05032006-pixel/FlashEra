import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CheckSquare,
  FileText,
  Calendar,
  Users,
  File,
  MessageSquareText,
} from 'lucide-react';

const WORKSPACE_MODULES = [
  {
    title: 'Tasks',
    description: 'Keep priorities and daily work in view.',
    icon: CheckSquare,
    to: '/tasks',
  },
  {
    title: 'Notes',
    description: 'Capture thoughts and useful information.',
    icon: FileText,
    to: '/notes',
  },
  {
    title: 'Calendar',
    description: 'See your schedule and plan your time.',
    icon: Calendar,
    to: '/calendar',
  },
  {
    title: 'Meetings',
    description: 'Create or join meetings and stay connected.',
    icon: Users,
    to: '/meetings',
  },
  {
    title: 'Documents',
    description: 'Keep important documents within reach.',
    icon: File,
    to: '/documents',
  },
  {
    title: 'AI Chat',
    description: 'Get AI assistance alongside your work.',
    icon: MessageSquareText,
    to: '/chat',
  },
];

/**
 * Full-bleed warm cream product overview grid showcasing FlashEra's six core workspace modules.
 */
const ProductWorkspaceSection = () => {
  return (
    <section
      id="preview"
      className="w-full bg-[#F4F1EA] text-[#0D1016] py-20 sm:py-28 px-5 sm:px-8 scroll-mt-16"
    >
      <div className="max-w-6xl mx-auto">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.22em] text-[#5A6270] uppercase mb-5">
          <span className="w-6 h-[1.5px] bg-[#F45B2A]" aria-hidden="true" />
          <span>PRODUCT</span>
        </div>

        {/* Section Heading */}
        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0D1016] leading-[1.12] mb-12 sm:mb-14">
          Everything you need, in one
          <br className="hidden sm:block" /> working space.
        </h2>

        {/* Seamless 3x2 Hairline Grid (grid gap avoids Bootstrap .border conflicts) */}
        <div className="bg-[#DDD8CE] p-[1px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1px]">
          {WORKSPACE_MODULES.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.title}
                to={item.to}
                style={{ textDecoration: 'none' }}
                className="group relative block bg-[#F4F1EA] hover:bg-[#ECE7DD] transition-colors duration-200 px-8 pt-9 pb-10 sm:px-9 sm:pt-10 sm:pb-12 no-underline focus:outline-none"
              >
                {/* Top-left Coral Accent Dash */}
                <span
                  className="absolute -top-[1px] left-8 sm:left-9 w-7 h-[2.5px] bg-[#F45B2A] z-10 transition-all duration-200 group-hover:w-10"
                  aria-hidden="true"
                />

                <Icon
                  size={22}
                  strokeWidth={1.75}
                  className="text-[#0D1016] mb-6"
                  aria-hidden="true"
                />

                <h3 className="text-[17px] font-bold text-[#0D1016] tracking-tight mb-2">
                  {item.title}
                </h3>

                <p className="text-[13px] text-[#5A6270] leading-relaxed m-0">
                  {item.description}
                </p>
              </NavLink>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ProductWorkspaceSection;
