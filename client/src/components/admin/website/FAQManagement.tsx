import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Power, HelpCircle, X, Loader2, AlertCircle } from 'lucide-react';
import { AdminWebsiteAPI } from '../../../api/adminWebsite.api';
import type { Faq } from '../../../api/adminWebsite.api';

export const FAQManagement: React.FC = () => {
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form Modal States
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedFaq, setSelectedFaq] = useState<Faq | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('General');
  const [displayOrder, setDisplayOrder] = useState<number>(0);
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const fetchFaqs = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminWebsiteAPI.getFaqs();
      setFaqs(res.data);
    } catch (err: any) {
      setError('Failed to fetch FAQs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const openModal = (faq: Faq | null = null) => {
    setSelectedFaq(faq);
    if (faq) {
      setQuestion(faq.question);
      setAnswer(faq.answer);
      setCategory(faq.category);
      setDisplayOrder(faq.displayOrder);
      setStatus(faq.status);
    } else {
      setQuestion('');
      setAnswer('');
      setCategory('General');
      setDisplayOrder(0);
      setStatus('active');
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim() || !category.trim()) return;

    const payload = {
      question: question.trim(),
      answer: answer.trim(),
      category: category.trim(),
      displayOrder,
      status,
    };

    try {
      setActionLoading(true);
      if (selectedFaq) {
        await AdminWebsiteAPI.updateFaq(selectedFaq._id, payload);
      } else {
        await AdminWebsiteAPI.createFaq(payload);
      }
      setModalOpen(false);
      fetchFaqs();
    } catch (err: any) {
      setError('Failed to save FAQ.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      setActionLoading(true);
      await AdminWebsiteAPI.deleteFaq(id);
      fetchFaqs();
    } catch (err: any) {
      setError('Failed to delete FAQ.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (faq: Faq) => {
    try {
      const newStatus = faq.status === 'active' ? 'inactive' : 'active';
      await AdminWebsiteAPI.toggleFaqStatus(faq._id, newStatus);
      fetchFaqs();
    } catch (err: any) {
      setError('Failed to toggle status.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl w-48" />
        <div className="h-64 bg-gray-150 dark:bg-gray-800 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Frequently Asked Questions</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage FAQ lists shown in the support and checkout sections</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/10"
        >
          <Plus className="w-4 h-4" /> Add FAQ
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {faqs.length === 0 ? (
        <div className="bg-white dark:bg-gray-850 border border-gray-100 dark:border-gray-850 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto mb-4">
            <HelpCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">No FAQs Found</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Add support questions to guide users through installation and payments.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/60 dark:border-gray-700/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/80 dark:bg-gray-900/50 border-b border-gray-200/80 dark:border-gray-700/80 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-4">Display Order</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Question</th>
                  <th className="px-6 py-4">Answer Preview</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50 text-sm">
                {faqs.map((faq) => (
                  <tr key={faq._id} className="hover:bg-indigo-50/20 dark:hover:bg-indigo-900/5 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-gray-600 dark:text-gray-400">#{faq.displayOrder}</td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-semibold rounded-lg border border-indigo-100 dark:border-indigo-900/30">
                        {faq.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-900 dark:text-white max-w-[200px] truncate">{faq.question}</td>
                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400 max-w-[300px] truncate">{faq.answer}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                          faq.status === 'active'
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {faq.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleToggleStatus(faq)}
                          title="Toggle FAQ status"
                          className={`p-2 rounded-xl transition-all ${
                            faq.status === 'active'
                              ? 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                              : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
                          }`}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openModal(faq)}
                          title="Edit FAQ"
                          className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-xl transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(faq._id)}
                          title="Delete FAQ"
                          className="p-2 text-rose-600 dark:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-xl transition-all"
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

      {/* FAQ Form Modal */}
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
              {selectedFaq ? 'Edit FAQ' : 'Create FAQ'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  FAQ Category *
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Account, Payments, Installation"
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Question *
                </label>
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="e.g. How do I download the project zip files?"
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                  Answer *
                </label>
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  rows={4}
                  required
                  placeholder="Type the detailed FAQ response answer..."
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={displayOrder}
                    onChange={(e) => setDisplayOrder(Number(e.target.value))}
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
                  disabled={actionLoading || !question.trim() || !answer.trim()}
                  className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-600/20 transition-all"
                >
                  {actionLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {selectedFaq ? 'Save Changes' : 'Create FAQ'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default FAQManagement;
