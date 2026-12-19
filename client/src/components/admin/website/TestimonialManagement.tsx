import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Power, Star, MessageSquare, Loader2, X, AlertCircle } from 'lucide-react';
import { AdminWebsiteAPI } from '../../../api/adminWebsite.api';
import type { Testimonial } from '../../../api/adminWebsite.api';

export const TestimonialManagement: React.FC = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTestimonial, setSelectedTestimonial] = useState<Testimonial | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [companyOrCollege, setCompanyOrCollege] = useState('');
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminWebsiteAPI.getTestimonials();
      setTestimonials(res.data);
    } catch (err: any) {
      setError('Failed to fetch testimonials.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const openModal = (t: Testimonial | null = null) => {
    setSelectedTestimonial(t);
    if (t) {
      setName(t.name);
      setRole(t.role || '');
      setCompanyOrCollege(t.companyOrCollege || '');
      setMessage(t.message);
      setRating(t.rating);
      setStatus(t.status);
      setAvatarPreview(t.avatar || null);
    } else {
      setName('');
      setRole('');
      setCompanyOrCollege('');
      setMessage('');
      setRating(5);
      setStatus('active');
      setAvatarPreview(null);
    }
    setAvatarFile(null);
    setModalOpen(true);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('role', role.trim());
    formData.append('companyOrCollege', companyOrCollege.trim());
    formData.append('message', message.trim());
    formData.append('rating', String(rating));
    formData.append('status', status);
    if (avatarFile) {
      formData.append('avatar', avatarFile);
    }

    try {
      setActionLoading(true);
      if (selectedTestimonial) {
        await AdminWebsiteAPI.updateTestimonial(selectedTestimonial._id, formData);
      } else {
        await AdminWebsiteAPI.createTestimonial(formData);
      }
      setModalOpen(false);
      fetchTestimonials();
    } catch (err: any) {
      setError('Failed to save testimonial.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this testimonial?')) return;
    try {
      setActionLoading(true);
      await AdminWebsiteAPI.deleteTestimonial(id);
      fetchTestimonials();
    } catch (err: any) {
      setError('Failed to delete testimonial.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (t: Testimonial) => {
    try {
      const newStatus = t.status === 'active' ? 'inactive' : 'active';
      await AdminWebsiteAPI.toggleTestimonialStatus(t._id, newStatus);
      fetchTestimonials();
    } catch (err: any) {
      setError('Failed to toggle testimonial status.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-gray-150 dark:bg-gray-800 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Customer Testimonials</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage user feedback, college references, and star ratings</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/10"
        >
          <Plus className="w-4 h-4" /> Add Testimonial
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {testimonials.length === 0 ? (
        <div className="bg-white dark:bg-gray-850 border border-gray-100 dark:border-gray-850 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto mb-4">
            <MessageSquare className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Testimonials</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Add client/student testimonials to showcase success stories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div
              key={t._id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/60 dark:border-gray-700/80 shadow-sm p-5 flex flex-col justify-between hover:shadow-md transition-all relative group"
            >
              {/* Rating Star Badges */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-0.5 text-amber-400">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} className={`w-4 h-4 ${idx < t.rating ? 'fill-current' : 'text-gray-200 dark:text-gray-700'}`} />
                  ))}
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    t.status === 'active'
                      ? 'bg-emerald-55/80 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {t.status}
                </span>
              </div>

              {/* Message */}
              <p className="text-gray-600 dark:text-gray-300 text-sm italic line-clamp-4 flex-1 mb-5">"{t.message}"</p>

              {/* Client Profile */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700/50">
                <div className="flex items-center gap-3">
                  <img
                    src={t.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(t.name)}`}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                  />
                  <div>
                    <h4 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1">{t.name}</h4>
                    <p className="text-xs text-gray-400 line-clamp-1">
                      {t.role} {t.companyOrCollege && `• ${t.companyOrCollege}`}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleToggleStatus(t)}
                    title="Toggle Visibility"
                    className={`p-1.5 rounded-lg transition-all ${
                      t.status === 'active'
                        ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                        : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => openModal(t)}
                    title="Edit Testimonial"
                    className="p-1.5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 rounded-lg transition-all"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(t._id)}
                    title="Delete Testimonial"
                    className="p-1.5 text-rose-650 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Testimonial Form Modal */}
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
              {selectedTestimonial ? 'Edit Testimonial' : 'Add Testimonial'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                    Client/Student Name *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                    Role/Designation
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. Software Engineer"
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                    Company/College Name
                  </label>
                  <input
                    type="text"
                    value={companyOrCollege}
                    onChange={(e) => setCompanyOrCollege(e.target.value)}
                    placeholder="e.g. IIT Bombay"
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                    Rating (1 to 5) *
                  </label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                    <option value="2">2 Stars</option>
                    <option value="1">1 Star</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Message *
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  required
                  placeholder="Type student testimonial / review commentary here..."
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                    Avatar Image
                  </label>
                  <div className="mt-1 flex items-center gap-4">
                    {avatarPreview && (
                      <img
                        src={avatarPreview}
                        alt="Avatar preview"
                        className="w-10 h-10 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer"
                    />
                  </div>
                </div>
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
                  disabled={actionLoading || !name.trim() || !message.trim()}
                  className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-600/20 transition-all"
                >
                  {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {selectedTestimonial ? 'Save Changes' : 'Create Testimonial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default TestimonialManagement;
