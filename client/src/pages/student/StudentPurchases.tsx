import { useEffect, useState } from 'react';
import { Download, Package, CheckCircle, Search, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { PurchasesAPI } from '../../api/purchases.api';

interface PurchasedProject {
  _id: string;
  project: {
    _id: string;
    title: string;
    thumbnail?: string;
    category?: { name: string } | string;
    description?: string;
  };
  order: {
    _id: string;
  };
  downloadAccess?: boolean;
  zipFile?: string;
  downloadUrl?: string;
}

export default function StudentPurchases() {
  const [purchases, setPurchases] = useState<PurchasedProject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const res = await PurchasesAPI.getPurchases();
      if (res.success) {
        setPurchases(res.data || []);
      }
    } catch (err: any) {
      toast.error('Failed to load purchased projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const handleDownload = (item: PurchasedProject) => {
    if (!item.downloadAccess) {
      toast.error('Download access for this order is restricted by admin.');
      return;
    }

    const downloadLink = item.zipFile || item.downloadUrl;
    if (!downloadLink) {
      toast.error('Source code file is being uploaded. Please check back shortly.');
      return;
    }

    window.open(downloadLink, '_blank');
    toast.success(`Downloading ${item.project.title}...`);
  };

  const filtered = purchases.filter((item) => {
    const title = item.project?.title || '';
    const cat = typeof item.project?.category === 'string' ? item.project.category : item.project?.category?.name || '';
    return title.toLowerCase().includes(search.toLowerCase()) || cat.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500">
            <Download className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              My Downloads & Purchased Projects
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Access and download full project source code, documentation & PPTs
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search purchased projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse"></div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Purchases Found</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Projects you purchase will immediately be unlocked here with ZIP downloads.
            </p>
          </div>
          <Link
            to="/student/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all"
          >
            <span>Browse Projects</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => {
            const categoryName = typeof item.project?.category === 'object' ? item.project?.category?.name : item.project?.category;
            return (
            <div
              key={idx}
              className="group p-5 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {item.project?.thumbnail ? (
                  <img
                    src={item.project.thumbnail}
                    alt={item.project.title}
                    className="w-full h-40 object-cover rounded-xl mb-4 group-hover:scale-102 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-40 rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 flex items-center justify-center mb-4 text-emerald-500">
                    <Package className="w-10 h-10" />
                  </div>
                )}

                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                    {categoryName || 'Academic Project'}
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-bold text-gray-400">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" /> Purchased
                  </span>
                </div>

                <h3 className="font-bold text-gray-900 dark:text-white line-clamp-2 text-base">
                  {item.project?.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                  {item.project?.description || 'Complete source code with database schema, documentation & setup guide.'}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] text-gray-400 block font-medium">Order ID</span>
                  <span className="text-xs font-mono font-bold text-gray-700 dark:text-gray-300">
                    #{item.order?._id?.slice(-6) || 'XXXXXX'}
                  </span>
                </div>

                <button
                  onClick={() => handleDownload(item)}
                  disabled={!item.downloadAccess}
                  className={`flex items-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold shadow-md transition-all ${
                    item.downloadAccess
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-500/20'
                      : 'bg-gray-200 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>Download ZIP</span>
                </button>
              </div>
            </div>
          )})}
        </div>
      )}
    </div>
  );
}
