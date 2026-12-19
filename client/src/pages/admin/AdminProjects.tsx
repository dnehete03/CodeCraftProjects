import React, { useState, useEffect } from 'react';
import { FolderOpen, Plus, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, Trash2, Edit } from 'lucide-react';
import { AdminProjectsAPI } from '../../api/adminProjects.api';
import type { AdminProject } from '../../api/adminProjects.api';
import { ProjectForm } from '../../components/admin/ProjectForm';

// Simple functional Project Table & Filters for MVP; will separate later if needed.
export const AdminProjects: React.FC = () => {
  const [projects, setProjects] = useState<AdminProject[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<AdminProject | null>(null);

  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AdminProjectsAPI.getProjects({ page, limit, search, status });
      if (res.success) {
        setProjects(res.projects);
        setTotal(res.total);
      }
    } catch (err: any) {
      console.error('Failed to fetch projects:', err);
      setError(err.response?.data?.message || 'Failed to load project list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [page, search, status]);

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPage(1);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(projects.map((p) => p._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selId) => selId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkAction = async (action: 'publish' | 'draft' | 'delete' | 'archive' | 'feature' | 'duplicate') => {
    if (selectedIds.length === 0) return;
    if (action === 'delete' && !window.confirm(`Are you sure you want to delete ${selectedIds.length} projects?`)) return;
    
    try {
      await AdminProjectsAPI.bulkAction(action, selectedIds);
      setSelectedIds([]);
      fetchProjects();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Bulk action failed.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await AdminProjectsAPI.deleteProject(id);
      fetchProjects();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete project.');
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <FolderOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">
              Project Management
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Manage marketplace projects, pricing, and media uploads.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchProjects}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => {
              setEditingProject(null);
              setIsFormOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-sm shadow-blue-500/20"
          >
            <Plus className="w-4 h-4" />
            Create Project
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 p-4 rounded-2xl flex items-center gap-3 text-rose-700 dark:text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Basic Filters & Bulk Actions */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
        <div className="flex gap-4 w-full md:w-auto items-center">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects..."
            className="w-full md:w-64 px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none"
          >
            <option value="">All Status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
          {(search || status) && (
            <button onClick={handleResetFilters} className="text-xs text-blue-500 hover:underline">Reset</button>
          )}
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-500 mr-2">{selectedIds.length} selected</span>
            <button onClick={() => handleBulkAction('publish')} className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg">Publish</button>
            <button onClick={() => handleBulkAction('draft')} className="px-3 py-1.5 text-xs font-medium text-white bg-orange-600 rounded-lg">Draft</button>
            <button onClick={() => handleBulkAction('feature')} className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg">Feature</button>
            <button onClick={() => handleBulkAction('archive')} className="px-3 py-1.5 text-xs font-medium text-white bg-gray-600 rounded-lg">Archive</button>
            <button onClick={() => handleBulkAction('duplicate')} className="px-3 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-lg">Duplicate</button>
            <button onClick={() => handleBulkAction('delete')} className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg">Delete</button>
          </div>
        )}
      </div>

      {/* Projects Table */}
      <div className="bg-white dark:bg-[#111111] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="bg-gray-50/50 dark:bg-gray-900/50 text-xs text-gray-500 dark:text-gray-400 uppercase">
              <tr>
                <th className="px-6 py-4 w-10">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === projects.length && projects.length > 0}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600"
                  />
                </th>
                <th className="px-6 py-4 font-semibold">Project</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Price</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center">
                    <div className="flex justify-center">
                      <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
                    </div>
                  </td>
                </tr>
              ) : projects.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                    No projects found.
                  </td>
                </tr>
              ) : (
                projects.map((project) => (
                  <tr key={project._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(project._id)}
                        onChange={() => handleSelectRow(project._id)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {project.thumbnail ? (
                          <img src={project.thumbnail} alt={project.title} className="w-10 h-10 rounded-lg object-cover" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center"><FolderOpen className="w-5 h-5 text-gray-400"/></div>
                        )}
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">{project.title}</p>
                          <p className="text-xs text-gray-500">{project.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{project.category?.name || 'Uncategorized'}</td>
                    <td className="px-6 py-4">
                      <span className="font-medium">₹{project.price.toLocaleString('en-IN')}</span>
                      {project.discountPrice && (
                         <span className="text-xs text-red-500 ml-2 line-through">₹{project.discountPrice.toLocaleString('en-IN')}</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                        project.status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {project.status}
                      </span>
                      {(project.featured || project.isFeatured) && <span className="ml-2 px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">Featured</span>}
                    </td>
                    <td className="px-6 py-4">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingProject(project);
                            setIsFormOpen(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(project._id)}
                          className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Controls */}
      {!loading && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md px-6 py-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
          <span className="text-xs text-gray-500 font-medium">
            Showing Page <span className="font-bold text-gray-900">{page}</span> of {totalPages}
          </span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 disabled:opacity-50"><ChevronLeft className="w-5 h-5"/></button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 disabled:opacity-50"><ChevronRight className="w-5 h-5"/></button>
          </div>
        </div>
      )}

      {isFormOpen && (
        <ProjectForm
          project={editingProject}
          onClose={() => setIsFormOpen(false)}
          onSuccess={() => {
            setIsFormOpen(false);
            fetchProjects();
          }}
        />
      )}

    </div>
  );
};

export default AdminProjects;
