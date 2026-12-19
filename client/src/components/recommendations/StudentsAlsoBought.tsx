import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Star } from 'lucide-react';
import { SearchAPI } from '../../api/search.api';
import type { Project } from '../../api/projects.api';


interface StudentsAlsoBoughtProps {
  projectId: string;
  limit?: number;
}

export const StudentsAlsoBought: React.FC<StudentsAlsoBoughtProps> = ({ projectId, limit = 6 }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!projectId) return;
    SearchAPI.getStudentsAlsoBought(projectId, limit)
      .then((data) => setProjects(data))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, [projectId, limit]);

  if (loading || projects.length === 0) return null;

  return (
    <section className="py-8">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Students Also Bought</h2>
          <p className="text-xs text-slate-400">Frequently purchased together by other developers</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {projects.map((project) => (
          <div
            key={project._id}
            className="group bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-3 flex flex-col justify-between transition-all hover:scale-[1.02]"
          >
            <div className="relative h-28 overflow-hidden rounded-lg bg-slate-950 mb-2">
              <img
                src={project.thumbnail || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=300&q=80'}
                alt={project.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200 group-hover:text-emerald-400 line-clamp-1">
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
