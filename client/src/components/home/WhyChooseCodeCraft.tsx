import { motion } from 'framer-motion';
import {
  FolderCode, Sparkles, FileText, Presentation, MessageSquareText,
  Code2, Headphones, ShieldCheck
} from 'lucide-react';

const PILLARS = [
  {
    icon: FolderCode,
    title: 'Ready-to-Deploy Codebases',
    description: 'Clean MVC, Microservices, and Full-Stack codebases built using current production frameworks like React 19, FastAPI, Node, and Next.js.',
    tag: 'Production Grade',
  },
  {
    icon: FileText,
    title: 'IEEE-Formatted Documentation',
    description: 'Every project comes complete with 60+ page university-ready documentation, SRS reports, System Design Architecture, and ER diagrams.',
    tag: 'Full SRS Included',
  },
  {
    icon: Sparkles,
    title: 'AI Viva Defense Prep',
    description: 'Anticipate examiner questions. Access intelligent AI-powered viva questions, architectural explanations, and algorithmic proofs.',
    tag: 'Viva Ready',
  },
  {
    icon: Presentation,
    title: 'Pre-Built Presentation Slides',
    description: 'Professionally formatted PowerPoint presentations with technical diagrams, flowcharts, and system walkthroughs ready for your seminar.',
    tag: 'Keynote & PPT',
  },
  {
    icon: Code2,
    title: 'Setup & Execution Guidance',
    description: 'Step-by-step installation instructions, environment setup steps, and configuration walkthroughs are included with every project.',
    tag: 'Setup Assistance',
  },
  {
    icon: Headphones,
    title: 'Direct Engineering Support',
    description: 'Stuck on environment configuration or library conflicts? Our experienced software engineers help you resolve setup hurdles quickly.',
    tag: 'Technical Mentors',
  },
  {
    icon: MessageSquareText,
    title: 'Custom Blueprint Development',
    description: 'Have a unique syllabus or innovative research proposal? Request bespoke architecture and full implementation tailored to your rubric.',
    tag: 'Bespoke Orders',
  },
  {
    icon: ShieldCheck,
    title: 'Verified & Secure Delivery',
    description: 'Instant download delivery right after purchase with 256-bit SSL encryption and verified licensing for educational peace of mind.',
    tag: 'Secure & Instant',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export default function WhyChooseCodeCraft() {
  return (
    <section className="py-16 md:py-24 border-b border-[#E0D9CE]" aria-label="Why Choose CodeCraft">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium mb-3.5">
            ✦ THE CODECRAFT STANDARD
          </div>
          <h2 className="font-serif text-3xl md:text-4xl lg:text-[2.6rem] font-medium text-[#1A1D1A] tracking-tight mb-4">
            Built with academic rigor,{' '}
            <span className="italic font-serif text-[#C87941]">
              engineered for the real world.
            </span>
          </h2>
          <p className="text-[#525852] text-sm md:text-base leading-relaxed">
            Everything required to confidently defend your semester or final-year capstone project — from verified source code to comprehensive academic documentation.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PILLARS.map((feature, i) => (
            <motion.div
              key={feature.title}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/50 rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] flex items-center justify-center text-[#243B36]">
                    <feature.icon className="w-5 h-5 text-[#243B36]" />
                  </div>
                  <span className="text-[10px] font-semibold text-[#8F5529] bg-[#F7F0E6] px-2 py-0.5 rounded border border-[#E8DAC5]">
                    {feature.tag}
                  </span>
                </div>
                <h3 className="font-serif text-base font-medium text-[#1A1D1A] mb-2 leading-snug">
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
