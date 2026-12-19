import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Power, Globe, X, Loader2, AlertCircle } from 'lucide-react';
import { AdminWebsiteAPI } from '../../../api/adminWebsite.api';
import type { SocialLink } from '../../../api/adminWebsite.api';

export const SocialLinks: React.FC = () => {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedLink, setSelectedLink] = useState<SocialLink | null>(null);
  const [platform, setPlatform] = useState('LinkedIn');
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const fetchLinks = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminWebsiteAPI.getSocialLinks();
      setLinks(res.data);
    } catch (err: any) {
      setError('Failed to fetch social links.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const openModal = (link: SocialLink | null = null) => {
    setSelectedLink(link);
    if (link) {
      setPlatform(link.platform);
      setUrl(link.url);
      setStatus(link.status);
    } else {
      setPlatform('LinkedIn');
      setUrl('');
      setStatus('active');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!platform || !url.trim()) return;

    const payload = {
      platform,
      url: url.trim(),
      status,
    };

    try {
      setActionLoading(true);
      if (selectedLink) {
        await AdminWebsiteAPI.updateSocialLink(selectedLink._id, payload);
      } else {
        await AdminWebsiteAPI.createSocialLink(payload);
      }
      setModalOpen(false);
      fetchLinks();
    } catch (err: any) {
      setError('Failed to save social link.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this social link?')) return;
    try {
      setActionLoading(true);
      await AdminWebsiteAPI.deleteSocialLink(id);
      fetchLinks();
    } catch (err: any) {
      setError('Failed to delete social link.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (link: SocialLink) => {
    try {
      const newStatus = link.status === 'active' ? 'inactive' : 'active';
      await AdminWebsiteAPI.updateSocialLink(link._id, { status: newStatus });
      fetchLinks();
    } catch (err: any) {
      setError('Failed to toggle social link status.');
    }
  };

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
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Social Media Connections</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Configure public footer social media redirection handles</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/10"
        >
          <Plus className="w-4 h-4" /> Add Link
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {links.length === 0 ? (
        <div className="bg-white dark:bg-gray-850 border border-gray-100 dark:border-gray-850 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto mb-4">
            <Globe className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Social Links</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Configure profile links to direct users to GitHub, LinkedIn, etc.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/60 dark:border-gray-700/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-gray-900/50 border-b border-gray-200/80 dark:border-gray-700/80 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Platform</th>
                  <th className="px-6 py-4">URL</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-sm">
                {links.map((link) => (
                  <tr key={link._id} className="hover:bg-indigo-50/20 dark:hover:bg-indigo-900/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">{link.platform}</td>
                    <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400 truncate max-w-sm">
                      <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline text-indigo-600 dark:text-indigo-400">
                        {link.url}
                      </a>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                          link.status === 'active'
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {link.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleToggleStatus(link)}
                          title="Toggle Status"
                          className={`p-2 rounded-xl transition-all ${
                            link.status === 'active'
                              ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                              : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openModal(link)}
                          title="Edit Link"
                          className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(link._id)}
                          title="Delete Link"
                          className="p-2 text-rose-600 dark:text-rose-455 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-xl transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Social Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-gray-100 dark:border-gray-700 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setModalOpen(false)}
              disabled={actionLoading}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              {selectedLink ? 'Edit Social Link' : 'Add Social Link'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Social Platform *
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                >
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Twitter/X">Twitter/X</option>
                  <option value="Instagram">Instagram</option>
                  <option value="Facebook">Facebook</option>
                  <option value="YouTube">YouTube</option>
                  <option value="GitHub">GitHub</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Profile URL *
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="e.g. https://linkedin.com/in/username"
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={actionLoading}
                  className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !url.trim()}
                  className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-600/20 transition-all"
                >
                  {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {selectedLink ? 'Save Changes' : 'Create Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default SocialLinks;
