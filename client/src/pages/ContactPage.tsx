import { useState } from 'react';
import { 
  Mail, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  Clock, 
  Headphones
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    category: 'General Inquiry',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 1000);
  };

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <Headphones className="w-3.5 h-3.5 text-[#C87941]" />
              <span>Academic Engineering Support</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-4 text-[#1A1D1A]">
              Connect with Our{' '}
              <span className="italic font-serif text-[#C87941]">
                Technical Mentors
              </span>
            </h1>
            <p className="text-[#525852] text-sm sm:text-base leading-relaxed">
              Have questions regarding source code setup, viva preparation, bespoke project requirements, or university compliance? We are here to assist.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Contact Info Cards */}
            <div className="space-y-4">
              <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#243B36] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-[#243B36]" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-medium text-[#1A1D1A]">Email Support</h3>
                  <p className="text-xs text-[#6B6F68] mb-1.5">Direct responses from engineering staff within 2 hours.</p>
                  <a href="mailto:support@codecraftprojects.com" className="text-xs font-medium text-[#C87941] hover:underline">
                    support@codecraftprojects.com
                  </a>
                </div>
              </div>

              <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#3B7A57] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5 text-[#3B7A57]" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-medium text-[#1A1D1A]">WhatsApp Assistance</h3>
                  <p className="text-xs text-[#6B6F68] mb-1.5">Quick guidance on downloads & environment setup.</p>
                  <span className="text-xs font-medium text-[#3B7A57]">
                    +91 98765 43210
                  </span>
                </div>
              </div>

              <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#243B36] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-[#243B36]" />
                </div>
                <div>
                  <h3 className="font-serif text-base font-medium text-[#1A1D1A]">Office Hours</h3>
                  <p className="text-xs text-[#6B6F68]">Mon – Sat: 9:00 AM – 10:00 PM IST</p>
                  <p className="text-xs text-[#6B6F68]">Sunday: 10:00 AM – 6:00 PM IST</p>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2 bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-10 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-3.5 border border-emerald-200">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="font-serif text-2xl font-medium mb-1.5 text-[#1A1D1A]">Message Sent Successfully</h3>
                  <p className="text-[#6B6F68] text-xs max-w-md mx-auto mb-6">
                    Thank you for reaching out. One of our academic support mentors will get back to you shortly via email.
                  </p>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({ name: '', email: '', phone: '', category: 'General Inquiry', subject: '', message: '' });
                    }}
                    className="px-5 py-2.5 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] font-medium rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <h2 className="font-serif text-xl font-medium text-[#1A1D1A] mb-1">Send Us a Direct Message</h2>
                  <p className="text-xs text-[#6B6F68] mb-4">Fill in your requirements below for priority response.</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] outline-none focus:border-[#243B36]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] outline-none focus:border-[#243B36]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                        Phone / WhatsApp (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="+91 98765 43210"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] outline-none focus:border-[#243B36]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                        Inquiry Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] outline-none focus:border-[#243B36] cursor-pointer"
                      >
                        <option value="General Inquiry">General Inquiry</option>
                        <option value="Project Setup Help">Project Setup Help</option>
                        <option value="Custom Project Request">Custom Project Request</option>
                        <option value="Viva Guidance">Viva Guidance</option>
                        <option value="Billing & Refund">Billing & Refund</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Brief overview of your query..."
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] outline-none focus:border-[#243B36]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#243B36] mb-1.5 uppercase tracking-wider">
                      Message Details *
                    </label>
                    <textarea
                      required
                      rows={4}
                      placeholder="Please specify your course, semester, tech requirements, and any specific questions..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs text-[#1A1D1A] outline-none focus:border-[#243B36]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto px-7 py-3 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] font-medium rounded-lg text-xs flex items-center justify-center gap-2 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-[#C87941]" />
                    <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
                  </button>
                </form>
              )}
            </div>

          </div>

        </div>
      </div>
    </PageTransition>
  );
}
