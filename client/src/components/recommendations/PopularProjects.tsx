import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, ArrowRight } from 'lucide-react';
import { SearchAPI } from '../../api/search.api';
import type { Project } from '../../api/projects.api';
import { ProjectCard } from '../common/ProjectCard';

interface PopularProjectsProps {
  title?: string;
  subtitle?: string;
  limit?: number;
  excludeIds?: string[];
  onProjectsLoaded?: (ids: string[]) => void;
}

export const PopularProjects: React.FC<PopularProjectsProps> = ({
  title = 'Popular Projects',
  subtitle = 'Top-rated projects with verified student reviews',
  limit = 4,
  excludeIds = [],
  onProjectsLoaded,
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    SearchAPI.getPopularProjects(limit)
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

  if (loading) return null;
  if (displayedProjects.length === 0) return null;

  return (
    <section className="py-8 md:py-10 border-b border-[#E0D9CE]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#F4EDE2] border border-[#E2D4C0] rounded-full text-xs font-medium text-[#8F5529] mb-3">
            <Flame className="w-3.5 h-3.5 text-[#C87941]" />
            <span>STUDENT PICKS</span>
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#1A1D1A] tracking-tight">{title}</h2>
          <p className="text-[#6B6F68] text-sm mt-1.5">{subtitle}</p>
        </div>

        <Link
          to="/projects?sort=rating"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C87941] hover:text-[#B56A35] transition-colors shrink-0 group"
        >
          <span>View Top Rated</span>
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
