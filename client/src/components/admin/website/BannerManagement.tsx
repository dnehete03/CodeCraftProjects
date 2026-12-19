import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Power, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { AdminWebsiteAPI } from '../../../api/adminWebsite.api';
import type { WebsiteBanner } from '../../../api/adminWebsite.api';
import BannerForm from './BannerForm';

export const BannerManagement: React.FC = () => {
  const [banners, setBanners] = useState<WebsiteBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBanner, setSelectedBanner] = useState<WebsiteBanner | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBanners = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminWebsiteAPI.getBanners();
      setBanners(res.data);
    } catch (err: any) {
      setError('Failed to fetch homepage banners.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  const handleSave = async (formData: FormData) => {
    try {
      setActionLoading(true);
      if (selectedBanner) {
        await AdminWebsiteAPI.updateBanner(selectedBanner._id, formData);
      } else {
        await AdminWebsiteAPI.createBanner(formData);
      }
      setModalOpen(false);
      fetchBanners();
    } catch (err: any) {
      setError('Failed to save banner.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this banner?')) return;
    try {
      setActionLoading(true);
      await AdminWebsiteAPI.deleteBanner(id);
      fetchBanners();
    } catch (err: any) {
      setError('Failed to delete banner.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (banner: WebsiteBanner) => {
    try {
      const newStatus = banner.status === 'active' ? 'inactive' : 'active';
      await AdminWebsiteAPI.toggleBannerStatus(banner._id, newStatus);
      fetchBanners();
    } catch (err: any) {
      setError('Failed to toggle status.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-64 bg-gray-150 dark:bg-gray-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Homepage Banners</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage promotional slides and hero content</p>
        </div>
        <button
          onClick={() => {
            setSelectedBanner(null);
            setModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20"
        >
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {banners.length === 0 ? (
        <div className="bg-white dark:bg-gray-850 border border-gray-100 dark:border-gray-850 rounded-2xl p-12 text-center">
          <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto mb-4">
            <ImageIcon className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Banners Found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Create your first homepage banner to display hero slides.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((banner) => (
            <div
              key={banner._id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/60 dark:border-gray-700/80 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-all group"
            >
              {/* Image Hero Preview */}
              <div className="h-44 bg-gray-100 dark:bg-gray-950 relative overflow-hidden flex items-center justify-center">
                {banner.image ? (
                  <img
                    src={banner.image}
                    alt={banner.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <ImageIcon className="w-10 h-10 text-gray-400" />
                )}
                {/* Status Badge overlay */}
                <span
                  className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-md shadow-sm border ${
                    banner.status === 'active'
                      ? 'bg-emerald-100/90 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                      : 'bg-gray-100/90 dark:bg-gray-950/80 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-800'
                  }`}
                >
                  {banner.status}
                </span>
                <span className="absolute top-4 right-4 bg-black/60 text-white text-xs font-mono px-2 py-0.5 rounded-md">
                  Order: {banner.displayOrder}
                </span>
              </div>

              {/* Banner Details */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg line-clamp-1">{banner.title}</h3>
                  {banner.subtitle && <p className="text-sm text-indigo-600 dark:text-indigo-400 font-medium line-clamp-1 mt-0.5">{banner.subtitle}</p>}
                  {banner.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 line-clamp-2">{banner.description}</p>}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700/50">
                  {banner.buttonText ? (
                    <span className="text-xs px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-300 font-mono font-medium">
                      Link: {banner.buttonText} → {banner.buttonLink || '/'}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-400 italic">No Button Configured</span>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleToggleStatus(banner)}
                      title="Toggle Banner Visibility"
                      className={`p-2 rounded-xl transition-all ${
                        banner.status === 'active'
                          ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                          : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      <Power className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedBanner(banner);
                        setModalOpen(true);
                      }}
                      title="Edit Banner"
                      className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-xl transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(banner._id)}
                      title="Delete Banner"
                      className="p-2 text-rose-600 dark:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <BannerForm
        isOpen={modalOpen}
        banner={selectedBanner}
        loading={actionLoading}
        onSave={handleSave}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
};
export default BannerManagement;
