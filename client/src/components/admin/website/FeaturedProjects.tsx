import React, { useState, useEffect } from 'react';
import { Plus, X, ArrowUp, ArrowDown, Search, Folder, AlertCircle } from 'lucide-react';
import { AdminWebsiteAPI } from '../../../api/adminWebsite.api';
import type { FeaturedProject } from '../../../api/adminWebsite.api';
import { ProjectsAPI } from '../../../api/projects.api';

export const FeaturedProjects: React.FC = () => {
  const [featuredList, setFeaturedList] = useState<FeaturedProject[]>([]);
  const [allProjects, setAllProjects] = useState<FeaturedProject[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchFeatured = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminWebsiteAPI.getFeaturedProjects();
      setFeaturedList(res.data);
    } catch (err: any) {
      setError('Failed to fetch featured projects.');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllProjects = async () => {
    try {
      const res = await ProjectsAPI.getProjects({ limit: 100 });
      setAllProjects(res.projects as any[]);
    } catch (err: any) {
      console.error('Failed to load all projects', err);
    }
  };

  useEffect(() => {
    fetchFeatured();
    fetchAllProjects();
  }, []);

  const handleAddFeatured = async (projectId: string) => {
    try {
      setActionLoading(true);
      setError(null);
      await AdminWebsiteAPI.addFeaturedProject(projectId);
      setSearchQuery('');
      fetchFeatured();
    } catch (err: any) {
      setError('Failed to add project to featured list.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveFeatured = async (projectId: string) => {
    try {
      setActionLoading(true);
      setError(null);
      await AdminWebsiteAPI.removeFeaturedProject(projectId);
      fetchFeatured();
    } catch (err: any) {
      setError('Failed to remove project.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === featuredList.length - 1) return;

    const newList = [...featuredList];
    const swapTarget = direction === 'up' ? index - 1 : index + 1;
    const temp = newList[index];
    newList[index] = newList[swapTarget];
    newList[swapTarget] = temp;

    // Build the order pairs
    const orderPairs = newList.map((proj, i) => ({
      projectId: proj._id,
      order: i + 1,
    }));

    try {
      setActionLoading(true);
      setFeaturedList(newList);
      await AdminWebsiteAPI.updateFeaturedOrder(orderPairs);
    } catch (err: any) {
      setError('Failed to update featured order.');
      fetchFeatured();
    } finally {
      setActionLoading(false);
    }
  };

  const filteredSearch = allProjects.filter(
    (proj) =>
      proj.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !featuredList.some((feat) => feat._id === proj._id)
  );

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl w-48" />
        <div className="h-48 bg-gray-150 dark:bg-gray-800 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Featured Projects</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Select and sort projects showcased on the homepage hero grids</p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Add Featured Project Autocomplete Search */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/60 dark:border-gray-700/80 p-5 shadow-sm space-y-4 relative">
        <h3 className="font-bold text-gray-900 dark:text-white text-base">Select Project to Feature</h3>
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search projects by title..."
            className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
          />
        </div>

        {searchQuery.trim().length > 0 && (
          <div className="absolute left-5 right-5 z-20 bg-white dark:bg-gray-850 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl max-h-60 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
            {filteredSearch.length === 0 ? (
              <div className="p-4 text-sm text-gray-500 text-center">No projects available to feature</div>
            ) : (
              filteredSearch.map((proj) => (
                <div
                  key={proj._id}
                  onClick={() => handleAddFeatured(proj._id)}
                  className="flex items-center justify-between p-3.5 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={proj.thumbnail || 'https://via.placeholder.com/150'}
                      alt={proj.title}
                      className="w-10 h-7 object-cover rounded-md border border-gray-200/60 dark:border-gray-750"
                    />
                    <div>
                      <div className="text-sm font-semibold text-gray-900 dark:text-white">{proj.title}</div>
                      <div className="text-xs text-gray-400">{typeof proj.category === 'object' ? proj.category?.name : proj.category || 'N/A'}</div>
                    </div>
                  </div>
                  <Plus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Featured Projects Reordering List */}
      {featuredList.length === 0 ? (
        <div className="bg-white dark:bg-gray-805 border border-gray-100 dark:border-gray-850 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-amber-50 dark:bg-amber-950/30 rounded-2xl flex items-center justify-center text-amber-600 dark:text-amber-400 mx-auto mb-4">
            <Folder className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Featured Projects</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Search and select projects above to pin them on the home grid.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-808 rounded-2xl border border-gray-200/60 dark:border-gray-700/80 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/30">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Project details</span>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions / Priority</span>
          </div>

          <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
            {featuredList.map((proj, index) => (
              <div key={proj._id} className="flex items-center justify-between p-4 hover:bg-gray-50/30 dark:hover:bg-gray-900/10 transition-colors">
                <div className="flex items-center gap-4">
                  <span className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs font-mono font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <img
                    src={proj.thumbnail || 'https://via.placeholder.com/150'}
                    alt={proj.title}
                    className="w-16 h-10 object-cover rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
                  />
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1">{proj.title}</h4>
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {typeof proj.category === 'object' ? proj.category?.name : proj.category || 'N/A'} • ₹{proj.price}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Reorder Buttons */}
                  <button
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0 || actionLoading}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl text-gray-500 dark:text-gray-400 disabled:opacity-30 transition-all"
                    title="Move Up"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === featuredList.length - 1 || actionLoading}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl text-gray-500 dark:text-gray-400 disabled:opacity-30 transition-all"
                    title="Move Down"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>

                  {/* Remove Button */}
                  <button
                    onClick={() => handleRemoveFeatured(proj._id)}
                    disabled={actionLoading}
                    className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-all"
                    title="Remove from Featured"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
export default FeaturedProjects;
