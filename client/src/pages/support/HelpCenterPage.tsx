import React, { useState } from 'react';
import { 
  HelpCircle, 
  Search, 
  BookOpen, 
  FileCheck, 
  CreditCard, 
  Download, 
  MessageSquare, 
  Award, 
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  PhoneCall,
  Mail
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../../components/layout/PageTransition';

export default function HelpCenterPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const helpTopics = [
    {
      icon: BookOpen,
      title: 'Getting Started & Architecture',
      description: 'Understand repository structures, folder hierarchies, and software patterns implemented in our blueprints.',
      link: '/documentation'
    },
    {
      icon: Download,
      title: 'Download & Environment Setup',
      description: 'Step-by-step guides for installing Node.js, Python virtualenvs, MongoDB, and running seed scripts locally.',
      link: '/documentation'
    },
    {
      icon: CreditCard,
      title: 'Payments, Invoices & Refunds',
      description: 'Information regarding Razorpay, UPI, GST invoices, and our 7-day technical verification refund guarantee.',
      link: '/refund-policy'
    },
    {
      icon: Award,
      title: 'Viva Defense & Capstone Slides',
      description: 'Prepare for faculty panel evaluations with included seminar PPTs, architecture diagrams, and defense Q&A kits.',
      link: '/projects'
    },
    {
      icon: FileCheck,
      title: 'Academic Licensing & Rules',
      description: 'Understand student single-use licensing, coursework terms, and fair use guidelines for college submissions.',
      link: '/terms'
    },
    {
      icon: MessageSquare,
      title: 'Live Engineering Support',
      description: 'Need remote assistance debugging a configuration issue? Connect directly with our core engineering mentors.',
      link: '/contact'
    }
  ];

  const filteredTopics = helpTopics.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <HelpCircle className="w-3.5 h-3.5 text-[#C87941]" />
              <span>Student Support & Knowledge Base</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-4 text-[#1A1D1A]">
              How Can We <span className="italic font-serif text-[#C87941]">Assist You?</span>
            </h1>
            <p className="text-[#525852] text-sm sm:text-base leading-relaxed mb-8 max-w-2xl mx-auto">
              Find technical setup guides, checkout assistance, curriculum advice, or reach out to our dedicated academic engineering mentors.
            </p>

            {/* Quick Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-3.5 w-4 h-4 text-[#6B6F68]" />
              <input
                type="text"
                placeholder="Search setup guides, errors, payments, or viva preparation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl text-xs sm:text-sm text-[#1A1D1A] placeholder-[#8A918A] outline-none focus:border-[#243B36] shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-colors"
              />
            </div>
          </div>

          {/* Quick Action Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
            <Link
              to="/documentation"
              className="p-5 bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/40 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F4EFE6] text-[#243B36] flex items-center justify-center mb-3">
                <BookOpen className="w-4 h-4 text-[#243B36]" />
              </div>
              <h3 className="font-serif font-medium text-sm text-[#1A1D1A] group-hover:text-[#243B36] transition-colors mb-1">
                Student Documentation
              </h3>
              <p className="text-xs text-[#6B6F68]">Setup manuals & blueprints</p>
            </Link>

            <Link
              to="/faq"
              className="p-5 bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/40 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F4EFE6] text-[#243B36] flex items-center justify-center mb-3">
                <HelpCircle className="w-4 h-4 text-[#243B36]" />
              </div>
              <h3 className="font-serif font-medium text-sm text-[#1A1D1A] group-hover:text-[#243B36] transition-colors mb-1">
                Common FAQs
              </h3>
              <p className="text-xs text-[#6B6F68]">Quick answers to top questions</p>
            </Link>

            <Link
              to="/system-status"
              className="p-5 bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/40 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F4EFE6] text-[#243B36] flex items-center justify-center mb-3">
                <ShieldCheck className="w-4 h-4 text-[#243B36]" />
              </div>
              <h3 className="font-serif font-medium text-sm text-[#1A1D1A] group-hover:text-[#243B36] transition-colors mb-1">
                System Status
              </h3>
              <p className="text-xs text-[#6B6F68]">Live uptime & operational health</p>
            </Link>

            <Link
              to="/contact"
              className="p-5 bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/40 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-[#F4EFE6] text-[#243B36] flex items-center justify-center mb-3">
                <MessageSquare className="w-4 h-4 text-[#C87941]" />
              </div>
              <h3 className="font-serif font-medium text-sm text-[#1A1D1A] group-hover:text-[#243B36] transition-colors mb-1">
                Contact Mentors
              </h3>
              <p className="text-xs text-[#6B6F68]">Direct email & chat support</p>
            </Link>
          </div>

          {/* Help Categories Grid */}
          <div className="mb-14">
            <h2 className="font-serif text-2xl font-medium text-[#1A1D1A] mb-6">
              Browse Topics by Category
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTopics.map((topic, idx) => {
                const Icon = topic.icon;
                return (
                  <Link
                    key={idx}
                    to={topic.link}
                    className="p-6 bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/40 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:-translate-y-0.5 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#243B36] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5 text-[#243B36]" />
                      </div>
                      <h3 className="font-serif font-medium text-base text-[#1A1D1A] group-hover:text-[#243B36] transition-colors mb-2">
                        {topic.title}
                      </h3>
                      <p className="text-xs text-[#6B6F68] leading-relaxed mb-4">
                        {topic.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-[#C87941] group-hover:text-[#B56A35] transition-colors pt-2 border-t border-[#EAE4D9]">
                      <span>Read Documentation</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Need Urgent Help Contact Banner */}
          <div className="bg-[#17221F] border border-[#2B3B36] rounded-2xl p-8 sm:p-10 text-[#F7F4EF] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 text-center md:text-left">
              <h3 className="font-serif text-2xl font-medium text-[#F7F4EF]">
                Facing an Urgent Setup Error Before Submission?
              </h3>
              <p className="text-xs sm:text-sm text-[#A2AAA4] max-w-xl">
                Our support engineers provide priority 1-on-1 configuration reviews to make sure your project starts smoothly on your local machine.
              </p>
            </div>
            <Link
              to="/contact"
              className="px-6 py-3 bg-[#C87941] hover:bg-[#B56A35] text-white rounded-lg font-medium text-xs sm:text-sm transition-all shadow shrink-0"
            >
              Open Support Ticket
            </Link>
          </div>

        </div>
      </div>
    </PageTransition>
  );
}
