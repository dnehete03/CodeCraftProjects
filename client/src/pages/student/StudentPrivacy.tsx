import { Shield } from 'lucide-react';

export default function StudentPrivacy() {
  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <Shield className="w-8 h-8 text-blue-500 animate-pulse" />
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Last updated: August 2026</p>
        </div>
      </div>
      
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 space-y-6 text-sm text-gray-600 dark:text-gray-450 leading-relaxed">
        <section className="space-y-2">
          <h3 className="font-bold text-gray-900 dark:text-white text-base">1. Information We Collect</h3>
          <p>
            We collect personal details necessary to facilitate project downloads, secure checkouts, and student profiling, including your full name, email address, phone number, and academic details.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-gray-900 dark:text-white text-base">2. Payment Security</h3>
          <p>
            Payment transactions are processed entirely through secure gateway systems (Razorpay and Stripe). CodeCraft does not store, collect, or transmit credit card, netbanking, or UPI details directly on our servers.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-gray-900 dark:text-white text-base">3. Data Retention</h3>
          <p>
            Your account configurations and download listings are retained indefinitely to enable persistent download links and license retrievals unless account cancellation is explicitly requested.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-gray-900 dark:text-white text-base">4. Cookies & Trackers</h3>
          <p>
            We use localized session cookies and JWT keys strictly to maintain authentication states, track items added to your shopping cart, and improve local portal system performance.
          </p>
        </section>
      </div>
    </div>
  );
}
