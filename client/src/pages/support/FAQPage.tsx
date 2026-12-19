import React, { useState } from 'react';
import { HelpCircle, ChevronDown, Search, ArrowRight, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../../components/layout/PageTransition';

export default function FAQPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [openItems, setOpenItems] = useState<number[]>([0, 1]);

  const categories = ['All', 'Projects & Code', 'Downloads & Setup', 'Payments & Invoices', 'Academic Defense'];

  const faqs = [
    {
      category: 'Projects & Code',
      q: 'What is included in each CodeCraft project download?',
      a: 'Every project includes the 100% complete source code (frontend client, backend API server, database migration/seed scripts), detailed architectural documentation, environment variable templates (.env.example), and an installation handbook.'
    },
    {
      category: 'Projects & Code',
      q: 'Can I customize the source code for my college requirements?',
      a: 'Yes! You are granted full access to inspect, refactor, and extend the codebase. You can modify database schemas, adjust styling, and introduce custom business logic to match your department evaluation rubrics.'
    },
    {
      category: 'Downloads & Setup',
      q: 'How do I download my project files after checkout?',
      a: 'Immediately upon successful payment, your project is unlocked in your Student Portal under "My Purchases" and "Downloads". You can download the zip package archive and view your license key anytime.'
    },
    {
      category: 'Downloads & Setup',
      q: 'What should I do if the project does not run on my computer?',
      a: 'First, review the included setup documentation to verify prerequisites (Node LTS, Python version, MongoDB connection string). If you still encounter exceptions, reach out to our engineering support team via live chat or email with terminal logs. We troubleshoot configuration issues within 24 hours.'
    },
    {
      category: 'Payments & Invoices',
      q: 'Which payment methods are accepted on CodeCraft?',
      a: 'We accept all major UPI applications (Google Pay, PhonePe, Paytm, BHIM), Indian and International Debit/Credit Cards, and Netbanking via encrypted Razorpay and Stripe gateways.'
    },
    {
      category: 'Payments & Invoices',
      q: 'Can I get a formal invoice for my college reimbursement?',
      a: 'Yes. A computerized GST tax invoice with your name, student ID, and transaction breakdown is automatically generated and downloadable from your Student Portal under "Invoices".'
    },
    {
      category: 'Academic Defense',
      q: 'Do you provide viva defense preparation kits and slides?',
      a: 'Yes, our academic projects include seminar presentation slide decks (.pptx), Entity-Relationship (ER) diagrams, data flow diagrams (DFDs), and frequently asked faculty viva questions with answers.'
    },
    {
      category: 'Payments & Invoices',
      q: 'What is your refund policy if the project has technical faults?',
      a: 'We offer a 7-day technical verification guarantee. If the repository exhibits unresolved defects or missing features that our engineering staff cannot rectify, you are eligible for a full refund. Please review our Refund Policy page for full details.'
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    const matchesSearch = faq.q.toLowerCase().includes(searchQuery.toLowerCase()) || faq.a.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleItem = (idx: number) => {
    setOpenItems(prev => 
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Banner */}
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <HelpCircle className="w-3.5 h-3.5 text-[#C87941]" />
              <span>Questions & Answers</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-4 text-[#1A1D1A]">
              Frequently Asked <span className="italic font-serif text-[#C87941]">Questions</span>
            </h1>
            <p className="text-[#525852] text-sm leading-relaxed mb-6">
              Find fast answers regarding project licenses, repository downloads, viva presentations, and payment security.
            </p>

            {/* Search Input */}
            <div className="relative max-w-lg mx-auto">
              <Search className="absolute left-4 top-3.5 w-4 h-4 text-[#6B6F68]" />
              <input
                type="text"
                placeholder="Search questions by keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl text-xs sm:text-sm text-[#1A1D1A] placeholder-[#8A918A] outline-none focus:border-[#243B36] shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-colors"
              />
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#243B36] text-[#F7F4EF]'
                    : 'bg-[#FFFCF8] border border-[#DDD7CE] text-[#525852] hover:bg-[#F4EFE6]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* FAQ Accordion List */}
          <div className="space-y-3 mb-12">
            {filteredFaqs.length === 0 ? (
              <div className="p-8 text-center bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl text-xs text-[#6B6F68]">
                No questions found matching your search. Please reach out to our team directly.
              </div>
            ) : (
              filteredFaqs.map((faq, idx) => {
                const isOpen = openItems.includes(idx);
                return (
                  <div
                    key={idx}
                    className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-colors"
                  >
                    <button
                      onClick={() => toggleItem(idx)}
                      className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer select-none"
                    >
                      <span className="font-serif font-medium text-sm sm:text-base text-[#1A1D1A]">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#8A918A] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#C87941]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 pt-1 border-t border-[#EAE4D9]/60 text-xs sm:text-sm text-[#525852] leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Need More Assistance Card */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="font-serif text-lg font-medium text-[#1A1D1A]">
                Still Have Unanswered Questions?
              </h3>
              <p className="text-xs text-[#6B6F68]">
                Our academic support mentors are available to clarify project scope or environment prerequisites.
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] font-medium text-xs rounded-lg transition-colors shadow-sm shrink-0"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Contact Mentors</span>
            </Link>
          </div>

        </div>
      </div>
    </PageTransition>
  );
}
