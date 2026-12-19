import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TECH_SHOWCASE } from '../../constants/marketplace';

const cardVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export default function TechnologyShowcase() {
  return (
    <section className="py-16 md:py-24" aria-label="Technology Showcase">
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
            Projects in Every{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-secondary-500">
              Technology
            </span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            From frontend frameworks to AI engines — find projects built with the tech stack you need.
          </p>
        </motion.div>

        {/* Technology Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 md:gap-4">
          {TECH_SHOWCASE.map((tech, i) => (
            <motion.div
              key={tech.name}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-20px' }}
            >
              <Link
                to={`/projects?tech=${encodeURIComponent(tech.name)}`}
                className="group block rounded-2xl p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl relative overflow-hidden bg-white dark:bg-gray-800/60 border border-gray-200/60 dark:border-gray-700/60"
              >
                {/* Hover glow */}
                <div className={`absolute inset-0 bg-gradient-to-br ${tech.gradient} opacity-0 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity duration-300`} />

                {/* Content */}
                <div className="relative z-10">
                  <div className={`w-10 h-10 mx-auto rounded-xl bg-gradient-to-br ${tech.gradient} flex items-center justify-center mb-3 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                    <span className="text-white font-bold text-sm">
                      {tech.name.charAt(0)}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                    {tech.name}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
