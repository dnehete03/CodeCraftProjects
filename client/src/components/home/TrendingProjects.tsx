import { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, TrendingUp, Download, Users, Loader2 } from 'lucide-react';
import { ProjectsAPI } from '../../api/projects.api';
import type { Project } from '../../api/projects.api';
import { getProjectGradient } from '../../constants/marketplace';

export default function TrendingProjects() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [trending, setTrending] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ProjectsAPI.getTrendingProjects()
      .then((data) => setTrending(data))
      .catch((err) => {
        console.error('Failed to load trending projects', err);
        setError('Failed to load trending projects');
      })
      .finally(() => setLoading(false));
  }, []);

  if (!loading && trending.length === 0) {
    return null;
  }

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const amount = direction === 'left' ? -340 : 340;
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  return (
    <section className="py-16 md:py-24" aria-label="Trending Projects">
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
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-xs font-semibold mb-4">
              <TrendingUp className="w-3.5 h-3.5" /> Hot right now
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Trending{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-500">
                Projects
              </span>
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-lg">
              The most popular projects this week — purchased and loved by students.
            </p>
          </div>
          <div className="flex items-center gap-3 mt-4 md:mt-0">
            <button
              onClick={() => scroll('left')}
              className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <Link
              to="/projects?sort=popular"
              className="group flex items-center gap-1 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
            >
              View All
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
          </div>
        ) : error ? (
          <div className="text-center py-12 text-rose-500">{error}</div>
        ) : (
          /* Horizontal Scroll */
          <div
            ref={scrollRef}
            className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {trending.map((project, i) => (
              <motion.div
                key={(project as any)._id}
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="flex-shrink-0 w-[300px] md:w-[340px] snap-start group"
              >
                <div className="glass rounded-2xl overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 border border-gray-200/50 dark:border-gray-700/50">
                  {/* Thumbnail */}
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <div className={`absolute inset-0 bg-gradient-to-br ${getProjectGradient(i)} flex items-center justify-center group-hover:scale-105 transition-transform duration-500`}>
                      <span className="text-white/90 text-5xl font-black">{project.title.charAt(0)}</span>
                    </div>
                    {/* Trending badge */}
                    <div className="absolute top-3 left-3 px-2.5 py-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center gap-1 shadow-lg">
                      <TrendingUp className="w-3 h-3" /> Trending
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex gap-1.5 mb-3">
                      {project.technologies.slice(0, 2).map((t) => (
                        <span key={t} className="px-2 py-0.5 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 text-[10px] font-semibold rounded-md">{t}</span>
                      ))}
                    </div>
                    <Link to={`/projects/${project.slug}`}>
                      <h3 className="font-bold text-gray-900 dark:text-white mb-3 line-clamp-2 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors text-sm leading-snug">
                        {project.title}
                      </h3>
                    </Link>

                    {/* Stats */}
                    <div className="flex items-center gap-4 mb-4 text-xs text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <Download className="w-3.5 h-3.5" />
                        <span>{project.downloads}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5" />
                        <span>{project.purchaseCount} purchased</span>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-800">
                      <div className="flex items-baseline gap-2">
                        {project.discountPrice ? (
                          <>
                            <span className="text-lg font-extrabold text-gray-900 dark:text-white">₹{project.discountPrice}</span>
                            <span className="text-xs text-gray-400 line-through">₹{project.price}</span>
                          </>
                        ) : (
                          <span className="text-lg font-extrabold text-gray-900 dark:text-white">₹{project.price}</span>
                        )}
                      </div>
                      <Link
                        to={`/projects/${project.slug}`}
                        className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline"
                      >
                        View Details →
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
