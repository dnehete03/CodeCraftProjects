import { motion } from 'framer-motion';
import { Search, Code2, TerminalSquare, Award } from 'lucide-react';

const STAGES = [
  {
    step: '01',
    icon: Search,
    title: 'Discover & Match',
    description: 'Filter projects by course (MCA, BCA, B.Tech), semester requirements, and preferred modern tech stack or use the AI matcher.',
  },
  {
    step: '02',
    icon: Code2,
    title: 'Instant Complete Access',
    description: 'Download the comprehensive bundle: verified source code, database dumps, IEEE synopsis, SRS documentation, and presentation decks.',
  },
  {
    step: '03',
    icon: TerminalSquare,
    title: 'One-Click Local Setup',
    description: 'Follow our tested setup guides and launch the application on your computer without dependency nightmares or broken imports.',
  },
  {
    step: '04',
    icon: Award,
    title: 'Ace Viva & Submission',
    description: 'Review typical examiner questions with AI assistance, understand the architectural decisions, and confidently defend your project.',
  },
];

export default function HowItWorks() {
  return (
    <section className="py-16 md:py-24" aria-label="How It Works">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium mb-3.5">
            ✦ THE SUBMISSION PATH
          </div>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-[2.6rem] font-medium text-[#1A1D1A] tracking-tight mb-4">
            From project discovery to{' '}
            <span className="italic font-serif text-[#C87941]">
              final viva defense.
            </span>
          </h2>
          <p className="text-[#525852] text-sm md:text-base leading-relaxed">
            A transparent four-stage journey designed to take you from a blank screen to a fully defended, top-grade software capstone.
          </p>
        </motion.div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STAGES.map((stage, idx) => (
            <motion.div
              key={stage.step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/50 rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-serif text-3xl font-light text-[#C87941]">
                    {stage.step}
                  </span>
                  <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] flex items-center justify-center text-[#243B36]">
                    <stage.icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="font-serif text-lg font-medium text-[#1A1D1A] mb-2">
                  {stage.title}
                </h3>
                <p className="text-xs text-[#5D635D] leading-relaxed">
                  {stage.description}
                </p>
              </div>

              {idx < STAGES.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-[1px] bg-[#DDD7CE]" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
