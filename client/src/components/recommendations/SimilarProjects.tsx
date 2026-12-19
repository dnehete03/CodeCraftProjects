import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Star, ArrowRight } from 'lucide-react';
import { SearchAPI } from '../../api/search.api';
import type { Project } from '../../api/projects.api';


interface SimilarProjectsProps {
  projectId: string;
  limit?: number;
}

export const SimilarProjects: React.FC<SimilarProjectsProps> = ({ projectId, limit = 6 }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!projectId) return;
    SearchAPI.getSimilarProjects(projectId, limit)
      .then((data) => setProjects(data))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [projectId, limit]);

  if (loading || projects.length === 0) return null;

  return (
    <section className="py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span>Similar Projects</span>
          </h2>
          <p className="text-xs text-slate-400">Based on category, technology stack, and difficulty level</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {projects.map((project: any) => (
          <div
            key={project._id}
            className="group bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 rounded-xl overflow-hidden p-3 flex flex-col justify-between transition-all hover:scale-[1.02]"
          >
            <div className="relative h-28 overflow-hidden rounded-lg bg-slate-950 mb-2">
              <img
                src={project.thumbnail || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=300&q=80'}
                alt={project.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              {project.similarityScore && (
                <div className="absolute top-1.5 right-1.5 bg-indigo-600/90 backdrop-blur-md px-1.5 py-0.5 rounded text-[9px] font-bold text-white">
                  {project.similarityScore}% Match
                </div>
              )}
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 line-clamp-1">
                <Link to={`/projects/${project.slug}`}>{project.title}</Link>
              </h4>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800">
                <span className="text-xs font-extrabold text-white">₹{project.discountPrice ?? project.price}</span>
                <span className="text-[10px] text-amber-400 font-bold flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-amber-400" />
                  {project.rating || 4.8}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
