import { useState } from 'react';
import { 
  BookOpen, 
  Compass, 
  ShoppingCart, 
  Download, 
  Package, 
  Heart, 
  CreditCard, 
  RotateCcw, 
  FileCheck, 
  MessageSquare, 
  HelpCircle,
  ChevronRight,
  ExternalLink,
  FileText
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StudentDocumentation() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSection, setActiveSection] = useState('getting-started');

  const sections = [
    { id: 'getting-started', title: 'Getting Started', icon: BookOpen },
    { id: 'browse-projects', title: 'Browse Projects', icon: Compass },
    { id: 'purchasing-projects', title: 'Purchasing Projects', icon: ShoppingCart },
    { id: 'downloads', title: 'Downloads & Setup', icon: Download },
    { id: 'orders', title: 'Orders & Tracking', icon: Package },
    { id: 'wishlist', title: 'Wishlist & Favorites', icon: Heart },
    { id: 'payments', title: 'Payments & Security', icon: CreditCard },
    { id: 'refund-policy', title: 'Refund Policy', icon: RotateCcw },
    { id: 'invoices', title: 'Invoices & Billing', icon: FileCheck },
    { id: 'support', title: 'Technical Support', icon: MessageSquare },
    { id: 'faq', title: 'FAQ & Troubleshooting', icon: HelpCircle },
  ];

  const filteredSections = sections.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-6">
      {/* Header Banner */}
      <div className="relative bg-slate-900 border border-slate-800 rounded-2xl p-8 text-white overflow-hidden shadow-xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700/80 mb-4">
            <FileText className="w-3.5 h-3.5 text-blue-500" />
            <span>Student Knowledge Base</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Student Documentation</h1>
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            Get instant support, learn how to configure environment variables, download purchased packages, and manage billing profiles.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-xl">
            <Compass className="absolute left-4 top-3.5 w-5 h-5 text-slate-500" />
            <input
              type="text"
              placeholder="Search documentation sections, guides, or FAQs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-550 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
            />
          </div>
        </div>
      </div>

      {/* Grid Layout: Sidebar Navigation & Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Navigation */}
        <div className="lg:col-span-1 space-y-2">
          <h3 className="px-3 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
            Documentation Index
          </h3>
          <nav className="space-y-1">
            {filteredSections.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSection(sec.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                    isActive
                      ? 'bg-blue-655 text-white shadow-md bg-blue-600'
                      : 'text-slate-650 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-blue-500'}`} />
                    <span>{sec.title}</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 opacity-50 ${isActive ? 'translate-x-0.5' : ''}`} />
                </button>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-250 dark:border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Need direct help?</h4>
              <p className="text-[11px] text-slate-500">Our customer support engineers are online to assist you locally.</p>
              <Link 
                to="/student/support" 
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline pt-1"
              >
                <span>Support Portal</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Content Area */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm min-h-[450px]">
          
          {/* 1. Getting Started */}
          {activeSection === 'getting-started' && (
            <section id="getting-started" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <BookOpen className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Getting Started</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                Welcome to the CodeCraft Student Portal! Our platform provides pre-packaged, fully tested full-stack academic projects. Each download contains source files, visual design assets, databases schemas, and setup instructions.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850/50 border border-slate-200 dark:border-slate-850">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">1. Explore Options</h4>
                  <p className="text-xs text-slate-500">Search projects in modern frameworks (React, Express, Django) with exact schemas.</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850/50 border border-slate-200 dark:border-slate-850">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-1">2. Run Locally</h4>
                  <p className="text-xs text-slate-500">Get clean guide books and startup scripts to run database and APIs instantly.</p>
                </div>
              </div>
            </section>
          )}

          {/* 2. Browse Projects */}
          {activeSection === 'browse-projects' && (
            <section id="browse-projects" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Compass className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Browse Projects</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                Finding the right framework and database configuration is simple:
              </p>
              <ul className="space-y-2 text-sm text-slate-650 dark:text-slate-400">
                <li>• Navigate to our main marketplace catalog.</li>
                <li>• Filter by tech-stacks (e.g. MERN Stack, Python Django, Android Java) or category.</li>
                <li>• Inspect live system preview screenshots, features listing, and pre-requisites before checkout.</li>
              </ul>
              <div className="pt-2">
                <Link to="/student/projects" className="px-4 py-2 bg-blue-650 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow bg-blue-600">
                  Browse Catalog
                </Link>
              </div>
            </section>
          )}

          {/* 3. Purchasing Projects */}
          {activeSection === 'purchasing-projects' && (
            <section id="purchasing-projects" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <ShoppingCart className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Purchasing Projects</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                Follow these simple steps to make a secure project purchase:
              </p>
              <ul className="space-y-2 text-sm text-slate-650 dark:text-slate-400 list-decimal pl-4">
                <li>Add the selected projects from catalog to your cart.</li>
                <li>Apply any active coupon codes in the checkout panel to redeem discounts.</li>
                <li>Proceed to checkout and complete the gateway transaction. The files will immediately bind to your portal profile.</li>
              </ul>
              <div className="pt-2">
                <Link to="/student/cart" className="text-xs font-bold text-blue-650 dark:text-blue-400 hover:underline">
                  Go to My Cart &rarr;
                </Link>
              </div>
            </section>
          )}

          {/* 4. Downloads & Setup */}
          {activeSection === 'downloads' && (
            <section id="downloads" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Download className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Downloads & Package Setup</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                All purchased items are saved permanently under your portal account:
              </p>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850/50 border border-slate-205 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
                <p><strong>Step 1:</strong> Visit <Link to="/student/downloads" className="text-blue-550 hover:underline font-bold">Student Downloads</Link> page.</p>
                <p><strong>Step 2:</strong> Click the "Download ZIP" link to pull the latest codebase archive.</p>
                <p><strong>Step 3:</strong> Unzip the archive, set up configuration variables (e.g. `.env`), and run `npm start` or the host server.</p>
              </div>
            </section>
          )}

          {/* 5. Orders & Tracking */}
          {activeSection === 'orders' && (
            <section id="orders" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Package className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Orders & Transaction Tracking</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                Our database records every invoice and purchase status:
              </p>
              <p className="text-sm text-slate-500 leading-relaxed">
                You can inspect transaction references, prices paid, coupon adjustments, and order completions in the <Link to="/student/orders" className="text-blue-500 font-bold hover:underline">Order History</Link> tab.
              </p>
            </section>
          )}

          {/* 6. Wishlist & Favorites */}
          {activeSection === 'wishlist' && (
            <section id="wishlist" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Heart className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Wishlist & Favorites</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                Don't lose track of projects you are studying. Click the heart icon on any project thumbnail to add it to your <Link to="/student/wishlist" className="text-blue-500 font-bold hover:underline">Wishlist</Link>. You can compare them later or purchase them whenever ready.
              </p>
            </section>
          )}

          {/* 7. Payments & Security */}
          {activeSection === 'payments' && (
            <section id="payments" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <CreditCard className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Payments & Security</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                All platform checkout sessions are routed over secure SSL handshakes. We process transactions via PCI-DSS compliant providers like Stripe and Razorpay, ensuring your financial information is never stored directly on our servers.
              </p>
            </section>
          )}

          {/* 8. Refund Policy */}
          {activeSection === 'refund-policy' && (
            <section id="refund-policy" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <RotateCcw className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Refund Policy</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                We back our deliverables with a professional **7-day money-back guarantee** if the project file is corrupted or setup issues cannot be resolved by our core engineers. You can initiate a cancellation review inside your <Link to="/student/refunds" className="text-blue-500 font-bold hover:underline">Refunds Panel</Link>.
              </p>
            </section>
          )}

          {/* 9. Invoices & Billing */}
          {activeSection === 'invoices' && (
            <section id="invoices" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <FileCheck className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Invoices & Billing</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                Billing declarations, CGST, SGST breakdown, and order amounts are compiled automatically into official PDF receipts. Download or print them from the <Link to="/student/invoices" className="text-blue-500 font-bold hover:underline">My Invoices</Link> log.
              </p>
            </section>
          )}

          {/* 10. Technical Support */}
          {activeSection === 'support' && (
            <section id="support" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <MessageSquare className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Technical Support Portal</h2>
              </div>
              <p className="text-sm text-slate-650 dark:text-slate-400 leading-relaxed">
                Having troubles setting up the database configuration? Open an official ticket in the <Link to="/student/support" className="text-blue-500 font-bold hover:underline">Support Center</Link> describing your issue. Our response window is usually under 24 hours.
              </p>
            </section>
          )}

          {/* 11. FAQ & Troubleshooting */}
          {activeSection === 'faq' && (
            <section id="faq" className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <HelpCircle className="w-6 h-6 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">FAQ & Troubleshooting</h2>
              </div>
              <div className="space-y-3">
                <details className="group p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800">
                  <summary className="font-semibold text-sm text-slate-900 dark:text-white cursor-pointer flex justify-between items-center">
                    <span>What should I do if my ZIP package is missing files?</span>
                    <span className="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Check your internet connection speed. If the download was interrupted, delete the corrupted file and re-download the package from your Downloads portal.
                  </p>
                </details>
                <details className="group p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800">
                  <summary className="font-semibold text-sm text-slate-900 dark:text-white cursor-pointer flex justify-between items-center">
                    <span>Which database engines do the MERN stack projects require?</span>
                    <span className="text-slate-400 group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    Most of our JS projects utilize MongoDB. You can set up a local database server or connect to a free MongoDB Atlas cloud cluster.
                  </p>
                </details>
              </div>
            </section>
          )}

        </div>
      </div>
    </div>
  );
}
