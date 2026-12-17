import React from 'react';
import { NavLink } from 'react-router-dom';
import { Check, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@mui/material';

export default function PricingSection() {
  const plans = [
    {
      name: 'Starter Workspace',
      badge: 'Free Forever',
      price: '$0',
      period: 'forever',
      description: 'Essential productivity workspace for solo builders, developers, and students.',
      features: [
        'Unlimited tasks & Kanban boards',
        'Rich markdown notes & docs vault',
        'Personal calendar & sprint sync',
        'P2P encrypted video meetings (up to 4 members)',
        '50 AI Assistant queries / month',
        'Local encrypted browser storage'
      ],
      ctaText: 'Start Free Today',
      ctaLink: '/register',
      highlighted: false
    },
    {
      name: 'Pro Workspace',
      badge: 'Most Popular',
      price: '$19',
      period: 'per month',
      description: 'Supercharged intelligence and limitless power for creators, founders, and scaling teams.',
      features: [
        'Everything in Starter Workspace included',
        'Unlimited multimodal Gemini AI queries',
        'AI document reading, summarization & OCR',
        'HD video rooms up to 25 members with screen share',
        'Real-time collaborative live notes',
        '100 MB file upload limit & cloud vault backup',
        'Priority 24/7 engineering support'
      ],
      ctaText: 'Get Started with Pro',
      ctaLink: '/register',
      highlighted: true
    }
  ];

  return (
    <section id="pricing" className="py-24 sm:py-32 px-5 sm:px-8 max-w-6xl mx-auto scroll-mt-24 relative">
      <div className="text-center max-w-2xl mx-auto mb-16 relative z-10">
        <div className="inline-flex items-center gap-3 text-[11px] font-mono font-semibold uppercase tracking-[0.22em] text-[#8E96A3] mb-3">
          <span className="w-6 h-[2px] bg-[#F45B2A]" />
          <span>TRANSPARENT, VALUE-FOCUSED PRICING</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F4F1EA] tracking-tight">
          Simple Plans for High-Output Work
        </h2>
        <p className="mt-4 text-sm sm:text-base text-[#8E96A3]">
          Start completely free today. Upgrade when you need boundless AI reasoning and expanded team collaboration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10 max-w-4xl mx-auto">
        {plans.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-2xl p-7 sm:p-9 flex flex-col justify-between transition-all duration-300 relative ${
              plan.highlighted
                ? 'bg-[#161A21] border-2 border-[#F45B2A]'
                : 'bg-[#161A21] border border-[#303640] hover:border-[#4B5568]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider font-mono text-[#8E96A3]">
                  {plan.name}
                </span>
                <span className={`text-[11px] font-mono font-bold uppercase tracking-wider ${
                  plan.highlighted ? 'text-[#F45B2A]' : 'text-[#8E96A3]'
                }`}>
                  {plan.badge}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-extrabold text-[#F4F1EA] tracking-tight">
                  {plan.price}
                </span>
                <span className="text-xs text-[#8E96A3]">/{plan.period}</span>
              </div>

              <p className="mt-3 text-xs sm:text-sm text-[#8E96A3] leading-relaxed">
                {plan.description}
              </p>

              <div className="h-px bg-[#262B35] my-6" />

              <div className="text-xs font-mono uppercase tracking-wider text-[#8E96A3] mb-3">
                Included Features:
              </div>

              <ul className="space-y-3">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F4F1EA]">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      plan.highlighted ? 'bg-[#F45B2A]/15 text-[#F45B2A]' : 'bg-[#22C55E]/15 text-[#22C55E]'
                    }`}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#262B35]">
              <NavLink to={plan.ctaLink} className="block w-full">
                <Button
                  fullWidth
                  variant={plan.highlighted ? 'contained' : 'outlined'}
                  endIcon={<ArrowRight size={15} />}
                  sx={{
                    py: 1.5,
                    borderRadius: '10px',
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    ...(plan.highlighted
                      ? {
                          bgcolor: '#F45B2A',
                          color: '#0D1016',
                          boxShadow: 'none',
                          '&:hover': {
                            bgcolor: '#FF6B3D',
                            boxShadow: 'none',
                          },
                        }
                      : {
                          borderColor: '#303640',
                          color: '#F4F1EA',
                          bgcolor: '#11141B',
                          '&:hover': {
                            borderColor: '#F45B2A',
                            bgcolor: '#1A1F28',
                            color: '#FFFFFF',
                          },
                        }),
                  }}
                >
                  {plan.ctaText}
                </Button>
              </NavLink>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
