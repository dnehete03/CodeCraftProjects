import { motion } from 'framer-motion';
import {
  FaReact, FaNodeJs, FaPython, FaJava, FaPhp, FaAndroid,
} from 'react-icons/fa6';
import {
  SiExpress, SiMongodb, SiTypescript, SiFlutter, SiTensorflow,
} from 'react-icons/si';
import { Cpu } from 'lucide-react';

const TECHNOLOGIES = [
  { name: 'React', icon: FaReact, color: '#61DAFB' },
  { name: 'Node.js', icon: FaNodeJs, color: '#339933' },
  { name: 'Express', icon: SiExpress, color: '#FFFFFF' },
  { name: 'MongoDB', icon: SiMongodb, color: '#47A248' },
  { name: 'TypeScript', icon: SiTypescript, color: '#3178C6' },
  { name: 'Python', icon: FaPython, color: '#3776AB' },
  { name: 'Java', icon: FaJava, color: '#ED8B00' },
  { name: 'PHP', icon: FaPhp, color: '#777BB4' },
  { name: 'Flutter', icon: SiFlutter, color: '#02569B' },
  { name: 'Android', icon: FaAndroid, color: '#3DDC84' },
  { name: 'Machine Learning', icon: SiTensorflow, color: '#FF6F00' },
  { name: 'AI', icon: Cpu, color: '#8B5CF6' },
];

const cardVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export default function TrustedTechnologies() {
  return (
    <section className="py-16 md:py-24" aria-label="Technologies">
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
            Built with Technologies You{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">Trust</span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Every project is built with industry-standard frameworks and tools used by top companies worldwide.
          </p>
        </motion.div>

        {/* Technology Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4 md:gap-6">
          {TECHNOLOGIES.map((tech, i) => (
            <motion.div
              key={tech.name}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-20px' }}
              whileHover={{ y: -6, scale: 1.05 }}
              className="group glass rounded-2xl p-5 flex flex-col items-center justify-center gap-3 cursor-pointer hover:shadow-lg transition-shadow duration-300"
            >
              <div
                className="w-12 h-12 md:w-14 md:h-14 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                style={{ backgroundColor: `${tech.color}15` }}
              >
                <tech.icon
                  className="w-7 h-7 md:w-8 md:h-8"
                  style={{ color: tech.color }}
                />
              </div>
              <span className="text-xs md:text-sm font-semibold text-gray-700 dark:text-gray-300 text-center leading-tight">
                {tech.name}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
