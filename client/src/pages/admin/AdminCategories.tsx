import React, { useState, useEffect } from 'react';
import { Folder, Plus, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, Trash2, Edit } from 'lucide-react';
import { AdminCategoriesAPI } from '../../api/adminCategories.api';
import type { AdminCategory } from '../../api/adminCategories.api';
import { CategoryForm } from '../../components/admin/CategoryForm';

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AdminCategoriesAPI.getCategories({ page, limit, search, status });
      if (res.success) {
        setCategories(res.categories);
        setTotal(res.total);
      }
    } catch (err: any) {
      console.error('Failed to fetch categories:', err);
      setError(err.response?.data?.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [page, search, status]);

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPage(1);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(categories.map((c) => c._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((sid) => sid !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBulkAction = async (action: 'activate' | 'deactivate' | 'delete') => {
    if (selectedIds.length === 0) return;
    if (action === 'delete' && !window.confirm(`Delete ${selectedIds.length} categories?`)) return;
    try {
      await AdminCategoriesAPI.bulkAction(action, selectedIds);
      setSelectedIds([]);
      fetchCategories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Bulk action failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await AdminCategoriesAPI.deleteCategory(id);
      fetchCategories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const totalPages = Math.ceil(total / limit) || 1;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
            <Folder className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">Category Management</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">Create, edit, and organize marketplace categories.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchCategories} disabled={loading} className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all">
            <RefreshCw className={`${loading ? 'animate-spin' : ''} w-4 h-4`} /> Refresh
          </button>
          <button onClick={() => { setEditingCategory(null); setIsFormOpen(true); }} className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-sm shadow-blue-500/20">
            <Plus className="w-4 h-4" /> Create Category
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 p-4 rounded-2xl flex items-center gap-3 text-rose-700 dark:text-rose-400 text-sm">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Filters & Bulk */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center mb-6">
        <div className="flex gap-4 w-full md:w-auto items-center">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories..." className="w-full md:w-64 px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none" />
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {(search || status) && (
            <button onClick={handleResetFilters} className="text-xs text-blue-500 hover:underline">Reset</button>
          )}
        </div>
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-500 mr-2">{selectedIds.length} selected</span>
            <button onClick={() => handleBulkAction('activate')} className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg">Activate</button>
            <button onClick={() => handleBulkAction('deactivate')} className="px-3 py-1.5 text-xs font-medium text-white bg-orange-600 rounded-lg">Deactivate</button>
            <button onClick={() => handleBulkAction('delete')} className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg">Delete</button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#111111] rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
            <thead className="bg-gray-50/50 dark:bg-gray-900/50 text-xs text-gray-500 dark:text-gray-400 uppercase">
              <tr>
                <th className="px-6 py-4 w-10">
                  <input type="checkbox" onChange={handleSelectAll} checked={selectedIds.length === categories.length && categories.length > 0} className="w-4 h-4 rounded border-gray-300 text-blue-600" />
                </th>
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Slug</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Created</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center">
                    <RefreshCw className="w-6 h-6 animate-spin text-gray-400" />
                  </td>
                </tr>
              ) : categories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-500">No categories found.</td>
                </tr>
              ) : (
                categories.map(cat => (
                  <tr key={cat._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <input type="checkbox" checked={selectedIds.includes(cat._id)} onChange={() => handleSelectRow(cat._id)} className="w-4 h-4 rounded border-gray-300 text-blue-600" />
                    </td>
                    <td className="px-6 py-4 flex items-center gap-3">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="w-8 h-8 rounded object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center"><Folder className="w-4 h-4 text-gray-400" /></div>
                      )}
                      <span>{cat.name}</span>
                    </td>
                    <td className="px-6 py-4">{cat.slug}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${cat.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}`}>{cat.status}</span>
                    </td>
                    <td className="px-6 py-4">{new Date(cat.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => { setEditingCategory(cat); setIsFormOpen(true); }} className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(cat._id)} className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md px-6 py-4 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm">
          <span className="text-xs text-gray-500 font-medium">Showing Page <span className="font-bold text-gray-900">{page}</span> of {totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 disabled:opacity-50"><ChevronLeft className="w-5 h-5" /></button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="p-2 disabled:opacity-50"><ChevronRight className="w-5 h-5" /></button>
          </div>
        </div>
      )}

      {isFormOpen && (
        <CategoryForm category={editingCategory} onClose={() => setIsFormOpen(false)} onSuccess={() => { setIsFormOpen(false); fetchCategories(); }} />
      )}
    </div>
  );
};

export default AdminCategories;
