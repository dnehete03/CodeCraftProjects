import React, { useState } from 'react';
import { BookOpen, FolderKanban, ShoppingBag, CreditCard, RotateCcw, ShieldCheck, Tag, Users } from 'lucide-react';

export default function AdminDocumentation() {
  const [activeSection, setActiveSection] = useState('projects');

  const sections = [
    { id: 'projects', title: 'Project Management', icon: FolderKanban },
    { id: 'orders', title: 'Order Fulfillment', icon: ShoppingBag },
    { id: 'payments', title: 'Payments & Razorpay', icon: CreditCard },
    { id: 'refunds', title: 'Refund Policy & Execution', icon: RotateCcw },
    { id: 'students', title: 'Student Management', icon: Users },
    { id: 'coupons', title: 'Coupons & Discounts', icon: Tag },
    { id: 'security', title: 'Security & Access Control', icon: ShieldCheck },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md p-6 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Admin System Documentation</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Standard Operating Procedures, platform architecture, and administrative workflows.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Navigation Sidebar */}
        <div className="md:col-span-1 space-y-1 bg-white dark:bg-gray-800 p-3 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm h-fit">
          <p className="px-3 py-2 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Chapters</p>
          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left ${
                  activeSection === s.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* Content Panel */}
        <div className="md:col-span-3 bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-6 text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
          {activeSection === 'projects' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">1. Project Lifecycle & Publishing</h2>
              <p>
                Every project created in the marketplace starts either as a <strong>Draft</strong> or is immediately set to <strong>Published</strong>.
              </p>
              <ul className="list-disc pl-5 space-y-2 text-xs">
                <li><strong>Draft:</strong> Project is visible only to Administrators in the Admin Projects console. Students cannot view or purchase draft projects.</li>
                <li><strong>Published:</strong> Project is instantly indexed and accessible in the public marketplace, category lists, and search queries.</li>
                <li><strong>Category Counts:</strong> Category project counts on the public website update dynamically from published projects in MongoDB.</li>
              </ul>
            </div>
          )}

          {activeSection === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">2. Order Management & Permissions</h2>
              <p>
                When a student completes a checkout transaction via Razorpay, an Order record is automatically inserted into MongoDB.
              </p>
              <ul className="list-disc pl-5 space-y-2 text-xs">
                <li><strong>Download Access:</strong> Enabled by default for completed orders. Admins can toggle download access directly in the Orders table.</li>
                <li><strong>Invoices:</strong> Invoices are generated with GST computations (18%) and unique invoice identifiers for every completed order.</li>
              </ul>
            </div>
          )}

          {activeSection === 'payments' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">3. Payment Lifecycle & Verification</h2>
              <p>
                Payments are processed through Razorpay Webhooks and verify signatures on the backend before completing orders.
              </p>
              <ul className="list-disc pl-5 space-y-2 text-xs">
                <li>All amounts in MongoDB Payment collections are recorded in smallest currency unit (paise) and displayed in INR (₹).</li>
                <li>Payment statuses: <code>Success</code>, <code>Pending</code>, <code>Failed</code>, <code>Refunded</code>.</li>
              </ul>
            </div>
          )}

          {activeSection === 'refunds' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">4. Refund & Cancellation Protocol</h2>
              <p>
                Students can request refunds within the eligible return window. Admins can approve or reject refund requests.
              </p>
              <ul className="list-disc pl-5 space-y-2 text-xs">
                <li>Approving a refund automatically revokes download access and updates the order status to <code>Cancelled</code>.</li>
                <li>All refund decisions are recorded with admin remarks in the database audit log.</li>
              </ul>
            </div>
          )}

          {activeSection === 'students' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">5. Student Directory & Moderation</h2>
              <p>
                Administrators can monitor student purchases, wishlist count, reviews given, and block/unblock accounts to enforce terms of service.
              </p>
            </div>
          )}

          {activeSection === 'coupons' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">6. Promotional Coupons & Discounts</h2>
              <p>
                Coupons can be configured for percentage discounts or fixed amounts with expiry dates and minimum cart thresholds.
              </p>
            </div>
          )}

          {activeSection === 'security' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">7. Security & Role-Based Access Control</h2>
              <p>
                All <code>/api/v1/admin/*</code> routes are protected by JWT authentication and role authorization (Admin / Super Admin).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
