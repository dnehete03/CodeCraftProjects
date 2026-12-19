import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ProjectsAPI } from '../../api/projects.api';
import type { Project } from '../../api/projects.api';
import ProjectCard from '../ui/ProjectCard';

export default function LatestProjects() {
  const [latest, setLatest] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ProjectsAPI.getLatestProjects()
      .then((data) => setLatest(data))
      .catch((err) => {
        console.error('Failed to load latest projects', err);
        setLatest([]);
      })
      .finally(() => setLoading(false));
  }, []);

  if (!loading && latest.length === 0) {
    return null;
  }

  return (
    <section className="py-16 md:py-24 relative" aria-label="Latest Projects">
      <div className="absolute inset-0 -z-10 bg-gray-50/50 dark:bg-gray-900/30" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs font-semibold mb-4">
              🆕 Just landed
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Latest{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-emerald-500">
                Uploads
              </span>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-lg">
              The newest additions to our marketplace — freshly built and recently updated.
            </p>
          </div>
          <Link
            to="/projects?sort=newest"
            className="group flex items-center gap-1 mt-4 md:mt-0 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
          >
            View All Latest
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : (
          /* Projects Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {latest.map((project, i) => (
              <ProjectCard key={project._id} project={project as any} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
