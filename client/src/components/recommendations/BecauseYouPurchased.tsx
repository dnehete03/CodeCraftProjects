import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, ArrowRight } from 'lucide-react';
import { SearchAPI } from '../../api/search.api';
import type { Project } from '../../api/projects.api';


export const BecauseYouPurchased: React.FC = () => {
  const [data, setData] = useState<{ purchasedProject: any; projects: Project[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    SearchAPI.getBecauseYouPurchased()
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data || !data.purchasedProject || data.projects.length === 0) return null;

  return (
    <section className="py-8 bg-gradient-to-r from-indigo-950/30 via-slate-900/60 to-purple-950/30 border border-indigo-500/20 rounded-3xl p-6 mb-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-indigo-500/20 border border-indigo-500/30 rounded-2xl text-indigo-400">
          <ShoppingBag className="w-6 h-6" />
        </div>
        <div>
          <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
            Because you purchased "{data.purchasedProject.title}"
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-white">Recommended Upgrades & Companion Projects</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {data.projects.slice(0, 3).map((project) => (
          <div
            key={project._id}
            className="group bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 rounded-2xl overflow-hidden p-4 flex gap-4 transition-all hover:scale-[1.01]"
          >
            <img
              src={project.thumbnail || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=200&q=80'}
              alt={project.title}
              className="w-24 h-24 object-cover rounded-xl shrink-0 group-hover:scale-105 transition-transform"
            />
            <div className="flex-1 flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-bold text-white group-hover:text-indigo-400 line-clamp-1">
                  <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                </h4>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1">{project.description}</p>
              </div>
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800">
                <span className="text-sm font-extrabold text-white">₹{project.discountPrice ?? project.price}</span>
                <Link
                  to={`/projects/${project.slug}`}
                  className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                >
                  <span>View</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
