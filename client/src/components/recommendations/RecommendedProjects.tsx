import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { SearchAPI } from '../../api/search.api';
import type { Project } from '../../api/projects.api';
import { ProjectCard } from '../common/ProjectCard';

interface RecommendedProjectsProps {
  title?: string;
  subtitle?: string;
  limit?: number;
  excludeIds?: string[];
  onProjectsLoaded?: (ids: string[]) => void;
}

export const RecommendedProjects: React.FC<RecommendedProjectsProps> = ({
  title = 'Recommended for You',
  subtitle = 'Academic blueprints aligned with your domain and development interest',
  limit = 4,
  excludeIds = [],
  onProjectsLoaded,
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    SearchAPI.getRecommendedProjects(limit)
      .then((data) => {
        if (isMounted) {
          setProjects(data);
          onProjectsLoaded?.(data.map((p) => p._id));
        }
      })
      .catch(() => {
        if (isMounted) setProjects([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [limit]);

  const displayedProjects = projects.filter((p) => !excludeIds.includes(p._id));

  if (loading) {
    return (
      <div className="py-8 md:py-10">
        <div className="h-7 w-48 bg-[#EAE4D9] rounded-lg animate-pulse mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-72 bg-[#EAE4D9]/70 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (displayedProjects.length === 0) return null;

  return (
    <section className="py-8 md:py-10 border-b border-[#E0D9CE]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#EAE4D9] border border-[#DDD7CE] rounded-full text-xs font-medium text-[#243B36] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#C87941]" />
            <span>DISCOVER</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#1A1D1A] tracking-tight">{title}</h2>
          <p className="text-[#6B6F68] text-sm mt-1.5">{subtitle}</p>
        </div>

        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C87941] hover:text-[#B56A35] transition-colors shrink-0 group"
        >
          <span>Explore Catalog</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {displayedProjects.map((project) => (
          <ProjectCard key={project._id} project={project} />
        ))}
      </div>
    </section>
  );
};
