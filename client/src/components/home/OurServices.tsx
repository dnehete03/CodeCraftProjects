import { motion } from 'framer-motion';
import {
  Store, Wrench, RefreshCw, Bug, FileText, Presentation,
  MessageSquareText, Users, Lightbulb
} from 'lucide-react';

const SERVICES = [
  { icon: Store, title: 'Ready-made Projects', description: 'Instant access to fully developed, tested and documented academic projects ready for submission.', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
  { icon: Wrench, title: 'Custom Development', description: 'Bespoke project development tailored precisely to your university guidelines and requirements.', color: 'text-violet-500', bg: 'bg-violet-50 dark:bg-violet-900/20' },
  { icon: RefreshCw, title: 'Project Modification', description: 'Need changes to an existing project? Our experts will modify features, UI or logic for you.', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  { icon: Bug, title: 'Bug Fixing', description: 'Stuck with errors? We debug and fix issues in your existing academic projects quickly.', color: 'text-rose-500', bg: 'bg-rose-50 dark:bg-rose-900/20' },
  { icon: FileText, title: 'Documentation Writing', description: 'Comprehensive project reports, IEEE format papers, and SRS documents written by experts.', color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
  { icon: Presentation, title: 'PPT Creation', description: 'Professional, animated PowerPoint presentations highlighting your project architecture.', color: 'text-pink-500', bg: 'bg-pink-50 dark:bg-pink-900/20' },
  { icon: MessageSquareText, title: 'Viva Preparation', description: 'One-on-one mock viva sessions and curated question banks to help you defend your project.', color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
  { icon: Users, title: 'Project Consultation', description: 'Not sure what to build? Get expert advice on selecting the best topic and tech stack.', color: 'text-cyan-500', bg: 'bg-cyan-50 dark:bg-cyan-900/20' },
  { icon: Lightbulb, title: 'Idea Validation', description: 'Validate your project ideas for feasibility, uniqueness and academic acceptance.', color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
];

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export default function OurServices() {
  return (
    <section className="py-16 md:py-24" aria-label="Our Services">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 text-xs font-semibold mb-4">
            ✦ End-to-End Solutions
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Our{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-500">
              Services
            </span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Beyond just a marketplace. We provide a complete ecosystem of services to ensure your academic success.
          </p>
        </motion.div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.map((service, i) => (
            <motion.div
              key={service.title}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="group flex flex-col p-8 glass rounded-3xl hover:shadow-xl transition-all duration-300 border border-gray-200/60 dark:border-gray-700/60"
            >
              <div className={`w-14 h-14 rounded-2xl ${service.bg} flex items-center justify-center mb-6 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300`}>
                <service.icon className={`w-7 h-7 ${service.color}`} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                {service.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed flex-grow">
                {service.description}
              </p>
              <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
                <a href="#" className="text-sm font-semibold text-primary-600 dark:text-primary-400 hover:underline inline-flex items-center gap-1">
                  Learn more <span className="text-lg leading-none group-hover:translate-x-1 transition-transform">→</span>
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
