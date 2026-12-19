import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ProjectsAPI } from '../../api/projects.api';
import type { Project } from '../../api/projects.api';
import { ProjectCard } from '../common/ProjectCard';

interface FeaturedProjectsProps {
  limit?: number;
  excludeIds?: string[];
  onProjectsLoaded?: (ids: string[]) => void;
}

export default function FeaturedProjects({
  limit = 4,
  excludeIds = [],
  onProjectsLoaded,
}: FeaturedProjectsProps) {
  const [featured, setFeatured] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    ProjectsAPI.getFeaturedProjects(limit)
      .then((data) => {
        if (isMounted) {
          setFeatured(data);
          onProjectsLoaded?.(data.map((p) => p._id));
        }
      })
      .catch(() => {
        if (isMounted) setFeatured([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [limit]);

  const displayedProjects = featured.filter((p) => !excludeIds.includes(p._id));

  if (!loading && displayedProjects.length === 0) return null;

  return (
    <section className="py-8 md:py-10 border-b border-[#E0D9CE]" aria-label="Featured Projects">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3"
      >
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#C87941]" />
            <span>CURATED EXCELLENCE</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#1A1D1A] tracking-tight">
            Featured Blueprints
          </h2>
          <p className="text-[#6B6F68] text-sm mt-1.5 max-w-xl">
            Selected projects featuring verified source code, IEEE documentation, and local setup scripts.
          </p>
        </div>

        <Link
          to="/projects?featured=true"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C87941] hover:text-[#B56A35] transition-colors shrink-0 group"
        >
          <span>View All Featured</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-72 bg-[#EAE4D9]/70 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {displayedProjects.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}
