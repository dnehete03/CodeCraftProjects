import React, { useEffect, useState, useRef } from 'react';
import { 
  LifeBuoy, 
  HelpCircle, 
  MessageSquare, 
  Send, 
  FileText, 
  Clock, 
  Plus, 
  X, 
  Paperclip,
  Loader2,
  ExternalLink,
  MessageCircle
} from 'lucide-react';
import { SupportAPI } from '../../api/support.api';
import type { SupportTicketItem } from '../../api/support.api';
import toast from 'react-hot-toast';

export const StudentSupport: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Technical');
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Low');
  const [description, setDescription] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await SupportAPI.getMyTickets();
      if (res.success) {
        setTickets(res.data || []);
      }
    } catch (err: any) {
      toast.error('Failed to load your support tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size exceeds the 5 MB limit');
        return;
      }
      setAttachment(file);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      toast.error('Please enter subject and description');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('subject', subject);
      formData.append('category', category);
      formData.append('priority', priority);
      formData.append('description', description);
      if (attachment) {
        formData.append('attachment', attachment);
      }

      const res = await SupportAPI.createTicket(formData);
      if (res.success) {
        toast.success('Support ticket created successfully!');
        setSubject('');
        setCategory('Technical');
        setPriority('Low');
        setDescription('');
        setAttachment(null);
        setModalOpen(false);
        fetchTickets();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create support ticket');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Open':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400 border border-blue-500/20';
      case 'In Progress':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-500/20';
      case 'Resolved':
        return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-500/20';
      case 'Closed':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 border border-gray-700/20';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const faqs = [
    { q: 'How do I download my purchased projects?', a: 'Once payment is confirmed, go to the Downloads tab in your Student Dashboard. Click download on the project to get the ZIP archive.' },
    { q: 'Can I request a refund if a project has issues?', a: 'Yes. Go to the Refunds tab, select the project order, and submit a refund request with your justification.' },
    { q: 'What payment options are supported?', a: 'We accept Credit/Debit Cards, UPI, Netbanking, and Wallets natively through Razorpay.' },
    { q: 'How can I get technical assistance for project setups?', a: 'You can create a technical support ticket here. Provide a descriptive details sheet, category, and any screenshot attachments.' }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12 p-4 md:p-6">
      {/* Header Banner */}
      <div className="relative bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border border-white/20 dark:border-gray-700/50 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <LifeBuoy className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white tracking-tight">Help & Support</h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Get immediate answers, submit help desk queries, and contact support representatives.</p>
          </div>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all shadow-lg shadow-violet-500/25 font-semibold text-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Support Ticket
        </button>
      </div>

      {/* Support Options Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* WhatsApp Card */}
        <a 
          href="https://wa.me/919876543210" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-white/70 dark:bg-gray-900/70 border border-white/20 dark:border-gray-700/50 rounded-2xl p-6 shadow-md hover:-translate-y-1 transition-all flex flex-col justify-between min-h-[160px]"
        >
          <div className="flex justify-between items-start">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <ExternalLink className="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-sm">WhatsApp Support</h3>
            <p className="text-xs text-gray-500 mt-1">Chat directly with a support agent on WhatsApp for quick setup questions.</p>
          </div>
        </a>

        {/* Email Card */}
        <a 
          href="mailto:support@codecraft.com" 
          className="bg-white/70 dark:bg-gray-900/70 border border-white/20 dark:border-gray-700/50 rounded-2xl p-6 shadow-md hover:-translate-y-1 transition-all flex flex-col justify-between min-h-[160px]"
        >
          <div className="flex justify-between items-start">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <ExternalLink className="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-sm">Email Help Desk</h3>
            <p className="text-xs text-gray-500 mt-1">Send us an email at support@codecraft.com for non-urgent administrative queries.</p>
          </div>
        </a>

        {/* Documentation Card */}
        <div className="bg-white/70 dark:bg-gray-900/70 border border-white/20 dark:border-gray-700/50 rounded-2xl p-6 shadow-md flex flex-col justify-between min-h-[160px]">
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white text-sm">Documentation</h3>
            <p className="text-xs text-gray-500 mt-1">Read guides and tutorials detailing project setups, databases, and dependencies.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ticket History */}
        <div className="bg-white/70 dark:bg-gray-900/70 border border-white/20 dark:border-gray-700/50 rounded-2xl p-6 shadow-xl space-y-4 flex flex-col">
          <div className="flex items-center gap-2 border-b border-gray-150 dark:border-gray-800 pb-3">
            <Clock className="w-5 h-5 text-indigo-500" />
            <h2 className="font-bold text-gray-900 dark:text-white text-base">Your Tickets History</h2>
          </div>

          {loading ? (
            <div className="flex-1 flex justify-center items-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : tickets.length === 0 ? (
            <div className="flex-1 flex flex-col justify-center items-center py-12 text-center text-gray-400 space-y-2">
              <MessageSquare className="w-8 h-8 opacity-40" />
              <p className="text-xs font-semibold">No tickets submitted yet.</p>
            </div>
          ) : (
            <div className="space-y-3 overflow-y-auto max-h-[400px]">
              {tickets.map((t) => (
                <div key={t._id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-2 text-xs border border-gray-100 dark:border-gray-750">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-gray-850 dark:text-white text-sm">{t.subject}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getStatusBadge(t.status)}`}>
                      {t.status}
                    </span>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed italic">"{t.description}"</p>
                  <div className="flex justify-between text-[10px] text-gray-400 pt-1 border-t border-gray-100 dark:border-gray-750">
                    <span>Category: <strong>{t.category}</strong> • Priority: <strong>{t.priority}</strong></span>
                    <span>{new Date(t.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  {t.attachment && (
                    <div className="pt-1.5 flex justify-end">
                      <a 
                        href={t.attachment} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="inline-flex items-center gap-1 text-[10px] text-blue-500 hover:underline"
                      >
                        <Paperclip className="w-3 h-3" /> View Attachment
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* FAQs */}
        <div className="bg-white/70 dark:bg-gray-900/70 border border-white/20 dark:border-gray-700/50 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-gray-150 dark:border-gray-800 pb-3">
            <HelpCircle className="w-5 h-5 text-emerald-500" />
            <h2 className="font-bold text-gray-900 dark:text-white text-base">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div key={i} className="space-y-1.5">
                <h4 className="font-bold text-gray-900 dark:text-white text-xs">{faq.q}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ticket Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-250 dark:border-gray-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-gray-100 dark:border-gray-850 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-indigo-500" /> Create Support Ticket
              </h3>
              <button 
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-800 transition-colors text-gray-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTicket} className="p-6 space-y-4 text-xs">
              {/* Subject */}
              <div className="space-y-1">
                <label className="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Subject</label>
                <input 
                  type="text" 
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Summarize your issue..."
                  className="w-full rounded-xl border border-gray-250 dark:border-gray-800 bg-transparent py-3 px-4 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Category */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-gray-250 dark:border-gray-800 bg-white dark:bg-gray-900 py-3 px-4 focus:ring-indigo-500 focus:border-indigo-500 text-gray-950 dark:text-white"
                  >
                    <option value="Technical">Technical Setup</option>
                    <option value="Billing">Billing & Checkout</option>
                    <option value="Refund">Refund / Cancel</option>
                    <option value="Account">Student Account</option>
                    <option value="General">Other / Feedback</option>
                  </select>
                </div>

                {/* Priority */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full rounded-xl border border-gray-250 dark:border-gray-800 bg-white dark:bg-gray-900 py-3 px-4 focus:ring-indigo-500 focus:border-indigo-500 text-gray-950 dark:text-white"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide detailed information about the query..."
                  rows={4}
                  className="w-full rounded-xl border border-gray-250 dark:border-gray-800 bg-transparent py-3 px-4 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white resize-none"
                  required
                />
              </div>

              {/* Attachment */}
              <div className="space-y-1">
                <label className="font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider block">Attachment (Optional)</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2.5 border border-gray-250 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl font-semibold flex items-center gap-2 cursor-pointer text-gray-700 dark:text-gray-300"
                  >
                    <Paperclip className="w-4 h-4" /> 
                    {attachment ? 'Change File' : 'Attach Screenshot'}
                  </button>
                  <span className="text-[11px] text-gray-400 font-medium truncate">
                    {attachment ? `${attachment.name} (${Math.round(attachment.size / 1024)} KB)` : 'Max 5MB (JPG, PNG, PDF)'}
                  </span>
                  {attachment && (
                    <button 
                      type="button" 
                      onClick={() => setAttachment(null)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-850 text-red-500 rounded-full cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange}
                  accept="image/*,application/pdf"
                  className="hidden" 
                />
              </div>

              {/* Buttons */}
              <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 dark:border-gray-850">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-850 font-bold hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer text-gray-700 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="py-2.5 px-5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold transition shadow-md shadow-violet-500/20 active:scale-95 disabled:opacity-50 flex items-center gap-2 cursor-pointer"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {submitting ? 'Submitting...' : 'Submit Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentSupport;
