import { motion } from 'framer-motion';
import { useCountUp } from '../../hooks/useCountUp';
import { FolderCode, GraduationCap, Building2, Cpu, ThumbsUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StatItemProps {
  end: number;
  suffix: string;
  label: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
  delay: number;
}

function StatItem({ end, suffix, label, icon: Icon, color, bgColor, delay }: StatItemProps) {
  const { ref, formatted, isInView } = useCountUp({ end, suffix, duration: 2500 });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center text-center"
    >
      <div className={`w-14 h-14 rounded-2xl ${bgColor} flex items-center justify-center mb-4`}>
        <Icon className={`w-7 h-7 ${color}`} />
      </div>
      <p className={`text-4xl md:text-5xl font-extrabold ${color} mb-2 tabular-nums`}>
        {isInView ? formatted : '0'}
      </p>
      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</p>
    </motion.div>
  );
}

const STATS = [
  {
    end: 500,
    suffix: '+',
    label: 'Projects',
    icon: FolderCode,
    color: 'text-primary-600 dark:text-primary-400',
    bgColor: 'bg-primary-50 dark:bg-primary-900/20',
  },
  {
    end: 2000,
    suffix: '+',
    label: 'Students',
    icon: GraduationCap,
    color: 'text-secondary-600 dark:text-secondary-400',
    bgColor: 'bg-secondary-50 dark:bg-secondary-900/20',
  },
  {
    end: 100,
    suffix: '+',
    label: 'Colleges',
    icon: Building2,
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-900/20',
  },
  {
    end: 50,
    suffix: '+',
    label: 'Technologies',
    icon: Cpu,
    color: 'text-teal-600 dark:text-teal-400',
    bgColor: 'bg-teal-50 dark:bg-teal-900/20',
  },
  {
    end: 98,
    suffix: '%',
    label: 'Customer Satisfaction',
    icon: ThumbsUp,
    color: 'text-rose-600 dark:text-rose-400',
    bgColor: 'bg-rose-50 dark:bg-rose-900/20',
  },
];

export default function AnimatedStatistics() {
  return (
    <section className="py-16 md:py-24 relative" aria-label="Statistics">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gray-50 dark:bg-gray-900/50" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Trusted by Students{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">
              Across India
            </span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Our numbers speak for themselves. Join thousands of students building their academic success with CodeCraft Projects.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 md:gap-6">
          {STATS.map((stat, i) => (
            <StatItem key={stat.label} {...stat} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}
