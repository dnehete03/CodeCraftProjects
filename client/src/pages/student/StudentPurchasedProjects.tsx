import { useEffect, useState } from 'react';
import { Download, Package, Search, Calendar, ShieldCheck, ChevronLeft, ChevronRight, Layers, Eye, Star, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { PurchasesAPI } from '../../api/purchases.api';
import { ReviewsAPI } from '../../api/reviews.api';
import authApi from '../../api/auth.api';

interface PurchasedProject {
  _id: string;
  project: {
    _id: string;
    title: string;
    thumbnail?: string;
    category?: { name: string } | string;
    description?: string;
    version?: string;
    license?: string;
  };
  order: {
    _id: string;
    totalAmount: number;
    paymentStatus: string;
  };
  purchaseDate: string;
  downloadAccess?: boolean;
  zipFile?: string;
  downloadUrl?: string;
}

export default function StudentPurchasedProjects() {
  const [purchases, setPurchases] = useState<PurchasedProject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [selectedProject, setSelectedProject] = useState<PurchasedProject | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  
  // Review Modal State
  const [reviewingProject, setReviewingProject] = useState<PurchasedProject | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 6;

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

  const handleDownload = async (item: PurchasedProject) => {
    if (!item.downloadAccess) {
      toast.error('Download access for this order is restricted by administrator.');
      return;
    }

    const projectId = item.project?._id;
    const projectTitle = item.project?.title || 'Project';

    if (!projectId) {
      toast.error('Invalid project identifier.');
      return;
    }

    try {
      setDownloadingId(projectId);
      toast.loading(`Preparing ${projectTitle} download...`, { id: 'dl-toast' });

      const response = await authApi.get(`/student/download-direct/${projectId}`, {
        responseType: 'blob',
      });

      const contentType = String(response.headers['content-type'] || '');
      if (contentType.includes('application/json')) {
        const text = await response.data.text();
        const errData = JSON.parse(text);
        toast.error(errData.message || 'Download failed.', { id: 'dl-toast' });
        return;
      }

      let fileName = `${projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-source-code.zip`;
      const disposition = String(response.headers['content-disposition'] || '');
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename="?([^";]+)"?/);
        if (match && match[1]) fileName = match[1];
      }

      const blob = new Blob([response.data], { type: 'application/zip' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success(`Downloading ${projectTitle}...`, { id: 'dl-toast' });
    } catch (err: any) {
      let msg = 'Failed to download source code file.';
      if (err.response?.data) {
        if (err.response.data instanceof Blob) {
          try {
            const text = await err.response.data.text();
            const parsed = JSON.parse(text);
            msg = parsed.message || msg;
          } catch {
            /* use default */
          }
        } else if (err.response.data.message) {
          msg = err.response.data.message;
        }
      }
      toast.error(msg, { id: 'dl-toast' });
    } finally {
      setDownloadingId(null);
    }
  };

  const handleOpenReview = (item: PurchasedProject) => {
    setReviewingProject(item);
    setRating(5);
    setComment('');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingProject || !reviewingProject.project._id) return;
    try {
      setSubmittingReview(true);
      await ReviewsAPI.addReview(reviewingProject.project._id, rating, comment);
      toast.success('Review submitted successfully!');
      setReviewingProject(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const filtered = purchases.filter((item) => {
    const title = item.project?.title || '';
    const cat = typeof item.project?.category === 'string' ? item.project.category : item.project?.category?.name || '';
    return title.toLowerCase().includes(search.toLowerCase()) || cat.toLowerCase().includes(search.toLowerCase());
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginatedItems = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              My Purchased Projects
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              View and download your purchased project source code and licenses
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by name or category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
          <div className="space-y-4 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 dark:bg-gray-800 rounded-xl" />
            ))}
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Purchased Projects</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              You have not purchased any projects yet. Explore our marketplace to unlock full source code.
            </p>
          </div>
          <Link
            to="/student/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-medium text-xs shadow-lg shadow-primary-500/20 transition-all"
          >
            Explore Projects
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-800/60 border-b border-gray-200 dark:border-gray-800 text-gray-500 dark:text-gray-400 uppercase font-semibold">
                <tr>
                  <th className="px-6 py-4">Thumbnail</th>
                  <th className="px-6 py-4">Project Name</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Version</th>
                  <th className="px-6 py-4">Purchase Date</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">License</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-900 dark:text-gray-100">
                {paginatedItems.map((item, idx) => {
                  const isDownloading = downloadingId === item.project?._id;

                  return (
                    <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="px-6 py-4">
                        <img
                          src={item.project?.thumbnail}
                          alt={item.project?.title}
                          className="w-12 h-12 rounded-xl object-cover border border-gray-200 dark:border-gray-700 shadow-xs"
                        />
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-900 dark:text-white max-w-xs">
                        {item.project?.title}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-semibold text-[11px]">
                          <Layers className="w-3 h-3" />
                          {typeof item.project?.category === 'string' ? item.project.category : item.project?.category?.name || 'Development'}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400 font-medium">
                        {item.project?.version || 'v1.0.0'}
                      </td>
                      <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {new Date(item.purchaseDate).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400">
                        ₹{(item.order?.totalAmount || 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {item.project?.license || 'Standard Commercial'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setSelectedProject(item)}
                            className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleOpenReview(item)}
                            className="p-2 rounded-xl bg-gray-100 hover:bg-amber-100 dark:bg-gray-800 dark:hover:bg-amber-900/30 text-gray-700 hover:text-amber-600 dark:text-gray-300 dark:hover:text-amber-400 transition-colors"
                            title="Write a Review"
                          >
                            <Star className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDownload(item)}
                            disabled={isDownloading}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-semibold text-xs shadow-sm transition-all"
                          >
                            {isDownloading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Download className="w-3.5 h-3.5" />
                            )}
                            {isDownloading ? 'Downloading...' : 'Download'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-800">
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Page {currentPage} of {totalPages} ({filtered.length} items)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Details Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Project Details</h3>
              <button
                onClick={() => setSelectedProject(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3">
              <img
                src={selectedProject.project?.thumbnail}
                alt={selectedProject.project?.title}
                className="w-full h-44 rounded-2xl object-cover border border-gray-200 dark:border-gray-700"
              />
              <h4 className="text-base font-bold text-gray-900 dark:text-white">{selectedProject.project?.title}</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-gray-50 dark:bg-gray-800 p-2.5 rounded-xl">
                  <span className="text-gray-400 block">Category</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{typeof selectedProject.project?.category === 'string' ? selectedProject.project.category : selectedProject.project?.category?.name || 'General'}</span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-2.5 rounded-xl">
                  <span className="text-gray-400 block">Version</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{selectedProject.project?.version || 'v1.0.0'}</span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-2.5 rounded-xl">
                  <span className="text-gray-400 block">Price Paid</span>
                  <span className="font-semibold text-emerald-600">₹{(selectedProject.order?.totalAmount || 0).toLocaleString()}</span>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 p-2.5 rounded-xl">
                  <span className="text-gray-400 block">License Type</span>
                  <span className="font-semibold text-gray-900 dark:text-white">{selectedProject.project?.license || 'Standard Commercial'}</span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setSelectedProject(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleDownload(selectedProject);
                  setSelectedProject(null);
                }}
                disabled={downloadingId === selectedProject.project?._id}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-semibold text-xs shadow-md"
              >
                {downloadingId === selectedProject.project?._id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                {downloadingId === selectedProject.project?._id ? 'Downloading...' : 'Download ZIP'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Review Modal */}
      {reviewingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-900 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl shadow-black/50 border border-gray-200 dark:border-gray-800 animate-slide-up">
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-500 fill-amber-500" /> Write a Review
              </h3>
              <button
                onClick={() => setReviewingProject(null)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmitReview} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          rating >= star
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-gray-300 dark:text-gray-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Comment
                </label>
                <textarea
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you think about this project?"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all resize-none"
                />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setReviewingProject(null)}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-primary-500 hover:bg-primary-600 disabled:opacity-50 transition-colors"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
