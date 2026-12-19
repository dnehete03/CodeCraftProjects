import PageTransition from '../components/layout/PageTransition';
import PricingOverview from '../components/home/PricingOverview';
import FAQ from '../components/home/FAQ';
import { motion } from 'framer-motion';

export default function PricingPage() {
  return (
    <PageTransition>
      <div className="min-h-screen py-10 md:py-14">
        {/* Page Header */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-4"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              ✦ TRANSPARENT INVESTMENT
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#1A1D1A] mb-3">
              Simple, Honest{' '}
              <span className="italic font-serif text-[#C87941]">
                Pricing
              </span>
            </h1>
            <p className="text-[#525852] text-sm sm:text-base leading-relaxed">
              Whether you need an instant verified blueprint or a custom capstone solution with end-to-end documentation, select the tier that matches your timeline.
            </p>
          </motion.div>
        </div>

        {/* Pricing Cards */}
        <PricingOverview />

        {/* FAQ section */}
        <FAQ />
      </div>
    </PageTransition>
  );
}
