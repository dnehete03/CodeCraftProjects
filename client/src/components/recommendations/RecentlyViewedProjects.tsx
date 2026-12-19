import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Star, ArrowRight } from 'lucide-react';
import { SearchAPI } from '../../api/search.api';
import type { Project } from '../../api/projects.api';


interface RecentlyViewedProjectsProps {
  title?: string;
  limit?: number;
}

export const RecentlyViewedProjects: React.FC<RecentlyViewedProjectsProps> = ({
  title = 'Recently Viewed Projects',
  limit = 6,
}) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    SearchAPI.getRecentlyViewedProjects(limit)
      .then((data) => setProjects(data))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [limit]);

  if (loading || projects.length === 0) return null;

  return (
    <section className="py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{title}</h2>
            <p className="text-xs text-slate-400">Pick up where you left off</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
        {projects.map((project) => (
          <Link
            key={project._id}
            to={`/projects/${project.slug}`}
            className="group bg-slate-900/60 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-3 flex flex-col justify-between transition-all hover:scale-[1.02]"
          >
            <div className="relative h-28 overflow-hidden rounded-lg bg-slate-950 mb-2">
              <img
                src={project.thumbnail || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=300&q=80'}
                alt={project.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 line-clamp-1">
                {project.title}
              </h4>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs font-extrabold text-white">₹{project.discountPrice ?? project.price}</span>
                <span className="text-[10px] text-amber-400 font-bold flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-400" />
                  {project.rating || 4.8}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
