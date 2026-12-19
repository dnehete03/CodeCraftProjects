import { motion } from 'framer-motion';
import { Check, Info, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const PRICING_PLANS = [
  {
    name: 'Standard Blueprint',
    description: 'Ready-made Verified Academic Project',
    price: 'Starting at ₹499',
    badge: null,
    features: [
      'Instant ZIP & Git Repository Download',
      'Complete Verified Source Code',
      'Database Schema & Initial Seed SQL',
      'Local Environment Setup Guide',
      'Basic Technical Documentation',
    ],
    support: 'Setup Support & FAQ',
    deliveryTime: 'Instant Access',
    buttonLabel: 'Browse Project Catalog',
    buttonTo: '/projects',
    highlighted: false,
  },
  {
    name: 'Custom Development',
    description: 'Bespoke Software Implementation',
    price: 'Custom Estimate',
    badge: 'Most Popular',
    features: [
      'Engineered to Your Syllabus & Specs',
      'Custom UI / UX & Feature Roadmap',
      'Direct Senior Developer Guidance',
      'Multiple Academic Review Milestones',
      'Full Source Code + Complete Ownership',
      'Remote Setup Assistance & Verification',
    ],
    support: '1-on-1 Engineering Support',
    deliveryTime: '7–15 Business Days',
    buttonLabel: 'Request Custom Proposal',
    buttonTo: '/contact',
    highlighted: true,
  },
  {
    name: 'Capstone Defense Bundle',
    description: 'Code + SRS + PPT + Viva Defense Kit',
    price: 'Custom Estimate',
    badge: 'Complete Package',
    features: [
      'Everything in Custom Development',
      '60+ Page IEEE-Formatted Report',
      'Complete SRS & UML System Diagrams',
      'Seminar Presentation PPT Deck',
      'AI Viva Simulator & Question Pack',
      'Pre-Defense Architectural Walkthrough',
    ],
    support: 'Dedicated Technical Mentor',
    deliveryTime: '10–20 Business Days',
    buttonLabel: 'Inquire About Defense Bundle',
    buttonTo: '/contact',
    highlighted: false,
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export default function PricingOverview() {
  return (
    <section className="py-12 md:py-16" aria-label="Pricing Overview">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
          {PRICING_PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className={`relative flex flex-col rounded-2xl p-7 transition-all duration-200 ${
                plan.highlighted
                  ? 'bg-[#243B36] text-[#F7F4EF] border-2 border-[#C87941] shadow-[0_12px_36px_rgba(36,59,54,0.18)] md:-translate-y-2'
                  : 'bg-[#FFFCF8] text-[#1A1D1A] border border-[#DDD7CE] shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-md'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[11px] font-semibold tracking-wider uppercase text-white shadow-xs bg-[#C87941]">
                  {plan.badge}
                </div>
              )}

              <div className="mb-6">
                <h3 className={`font-serif text-xl font-medium mb-1.5 ${plan.highlighted ? 'text-[#F7F4EF]' : 'text-[#1A1D1A]'}`}>
                  {plan.name}
                </h3>
                <p className={`text-xs h-9 ${plan.highlighted ? 'text-[#A2AAA4]' : 'text-[#6B6F68]'}`}>
                  {plan.description}
                </p>
                <div className={`mt-3 pt-3 border-t ${plan.highlighted ? 'border-[#304540]' : 'border-[#EAE4D9]'}`}>
                  <span className={`font-serif text-2xl font-semibold ${plan.highlighted ? 'text-[#F7F4EF]' : 'text-[#243B36]'}`}>
                    {plan.price}
                  </span>
                </div>
              </div>

              <ul className="flex-grow space-y-3 mb-6">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      plan.highlighted ? 'bg-[#C87941]/20 text-[#C87941]' : 'bg-[#EAE4D9] text-[#243B36]'
                    }`}>
                      <Check className="w-2.5 h-2.5" />
                    </div>
                    <span className={`text-xs ${plan.highlighted ? 'text-[#D8D5CF]' : 'text-[#4A4F4A]'}`}>
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <div className={`space-y-2 mb-6 pt-4 border-t ${plan.highlighted ? 'border-[#304540]' : 'border-[#EAE4D9]'}`}>
                <div className={`flex items-center gap-2 text-xs ${plan.highlighted ? 'text-[#A2AAA4]' : 'text-[#6B6F68]'}`}>
                  <Info className="w-3.5 h-3.5 text-[#C87941]" />
                  <span>Timeline: <strong className={plan.highlighted ? 'text-[#F7F4EF]' : 'text-[#1A1D1A]'}>{plan.deliveryTime}</strong></span>
                </div>
                <div className={`flex items-center gap-2 text-xs ${plan.highlighted ? 'text-[#A2AAA4]' : 'text-[#6B6F68]'}`}>
                  <Sparkles className="w-3.5 h-3.5 text-[#C87941]" />
                  <span>Mentorship: <strong className={plan.highlighted ? 'text-[#F7F4EF]' : 'text-[#1A1D1A]'}>{plan.support}</strong></span>
                </div>
              </div>

              <Link
                to={plan.buttonTo}
                className={`w-full py-3 px-5 rounded-lg text-xs font-medium text-center transition-all cursor-pointer ${
                  plan.highlighted
                    ? 'bg-[#C87941] hover:bg-[#B56A35] text-white shadow-xs'
                    : 'bg-[#F7F4EF] hover:bg-[#EAE4D9] text-[#243B36] border border-[#DDD7CE]'
                }`}
              >
                {plan.buttonLabel}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
