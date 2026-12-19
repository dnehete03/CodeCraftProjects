import { motion } from 'framer-motion';
import { useCountUp } from '../../hooks/useCountUp';
import { FolderCode, GraduationCap, Building2, Cpu, ThumbsUp, Clock } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatItemProps {
  end: number;
  suffix: string;
  label: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  delay: number;
  isString?: boolean;
}

function StatItem({ end, suffix, label, icon: Icon, color, bgColor, delay, isString = false }: StatItemProps) {
  const { ref, formatted, isInView } = useCountUp({ end: isString ? 0 : end, suffix, duration: 2500 });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center text-center p-6 glass rounded-3xl border border-gray-200/50 dark:border-gray-700/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      <div className={`w-14 h-14 rounded-2xl ${bgColor} flex items-center justify-center mb-4`}>
        <Icon className={`w-7 h-7 ${color}`} />
      </div>
      <p className={`text-3xl md:text-4xl font-extrabold ${color} mb-2 tabular-nums`}>
        {isString ? suffix : (isInView ? formatted : '0')}
      </p>
      <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">{label}</p>
    </motion.div>
  );
}

const STATS = [
  {
    end: 0,
    suffix: 'Verified',
    label: 'Source Code',
    icon: FolderCode,
    color: 'text-primary-600 dark:text-primary-400',
    bgColor: 'bg-primary-50 dark:bg-primary-900/20',
    isString: true,
  },
  {
    end: 0,
    suffix: 'Full Access',
    label: 'Database & Assets',
    icon: GraduationCap,
    color: 'text-secondary-600 dark:text-secondary-400',
    bgColor: 'bg-secondary-50 dark:bg-secondary-900/20',
    isString: true,
  },
  {
    end: 0,
    suffix: 'Standardized',
    label: 'Academic Rubrics',
    icon: Building2,
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-900/20',
    isString: true,
  },
  {
    end: 0,
    suffix: 'Modern',
    label: 'Tech Stacks',
    icon: Cpu,
    color: 'text-teal-600 dark:text-teal-400',
    bgColor: 'bg-teal-50 dark:bg-teal-900/20',
    isString: true,
  },
  {
    end: 0,
    suffix: 'Instant',
    label: 'Digital Delivery',
    icon: ThumbsUp,
    color: 'text-rose-600 dark:text-rose-400',
    bgColor: 'bg-rose-50 dark:bg-rose-900/20',
    isString: true,
  },
  {
    end: 0,
    suffix: '24/7',
    label: 'Support',
    icon: Clock,
    color: 'text-indigo-600 dark:text-indigo-400',
    bgColor: 'bg-indigo-50 dark:bg-indigo-900/20',
    isString: true,
  },
];

export default function TrustSection() {
  return (
    <section className="py-16 md:py-24 relative" aria-label="Trust and Statistics">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gray-50/80 dark:bg-gray-900/40" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-4">
            ✦ Trusted Marketplace
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Trusted by Students{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">
              Nationwide
            </span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Our track record speaks for itself. We are committed to delivering the highest quality academic projects.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {STATS.map((stat, i) => (
            <StatItem key={stat.label} {...stat} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}
