import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Sparkles, FileText, Presentation, MessageSquareText, Map, ArrowRight } from 'lucide-react';

const AI_FEATURES = [
  {
    icon: Sparkles,
    title: 'Curriculum Matcher',
    description: 'Provide your branch, semester, and domain interests for peer-reviewed project alignment.',
    tag: 'Personalized',
  },
  {
    icon: FileText,
    title: 'Automated Synopsis & SRS',
    description: 'Generate complete university-compliant documentation, architecture outlines, and test scenarios.',
    tag: 'IEEE Formatted',
  },
  {
    icon: Presentation,
    title: 'Defense Slide Decks',
    description: 'Create technical PowerPoint presentations with architecture and workflow diagrams.',
    tag: 'Keynote & PPT',
  },
  {
    icon: MessageSquareText,
    title: 'Viva Defense Simulator',
    description: 'Practice answering examiner questions on algorithms, database design, and edge cases.',
    tag: 'Viva Prep',
  },
  {
    icon: Map,
    title: 'Execution Roadmap',
    description: 'Step-by-step technical milestone guides to run and understand every component.',
    tag: 'Setup Guide',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export default function AIProjectFinder() {
  return (
    <section className="py-12 md:py-16" aria-label="AI Project Finder">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Editorial CTA Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-2xl bg-[#17221F] border border-[#2B3B36] p-8 md:p-12 mb-14 shadow-xl"
        >
          <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8 justify-between">
            <div className="flex-1 text-center lg:text-left max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C87941]/20 border border-[#C87941]/30 text-[#E5A072] text-xs font-medium mb-4">
                <Sparkles className="w-3.5 h-3.5 text-[#C87941]" />
                <span>AI Engineering Assistant</span>
              </div>
              <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl font-medium text-[#F7F4EF] mb-3 leading-tight">
                Find the Perfect Academic Blueprint{' '}
                <span className="italic font-serif text-[#C87941]">
                  with AI
                </span>
              </h2>
              <p className="text-[#A2AAA4] text-sm md:text-base leading-relaxed mb-6">
                Tell us your syllabus requirements, semester timeline, and stack preference. Our AI engine analyzes our verified catalog to recommend the ideal project in seconds.
              </p>
              <Link
                to="/ai-project-finder"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C87941] hover:bg-[#B56A35] text-white font-medium rounded-lg text-xs shadow-xs transition-all cursor-pointer"
              >
                <span>Launch AI Finder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {AI_FEATURES.map((feature, i) => (
            <motion.div
              key={feature.title}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/50 rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <div className="w-9 h-9 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#243B36] flex items-center justify-center">
                    <feature.icon className="w-4 h-4 text-[#243B36]" />
                  </div>
                  <span className="text-[10px] font-semibold text-[#8F5529] bg-[#F7F0E6] px-2 py-0.5 rounded border border-[#E8DAC5]">
                    {feature.tag}
                  </span>
                </div>
                <h3 className="font-serif text-base font-medium text-[#1A1D1A] mb-1.5 leading-snug">
                  {feature.title}
                </h3>
                <p className="text-xs text-[#5D635D] leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
