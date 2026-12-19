import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { XCircle, RefreshCw, ShoppingCart, Headphones } from 'lucide-react';

export default function OrderFailed() {
  return (
    <div className="max-w-2xl mx-auto py-12 px-4 space-y-8">
      {/* ── Failed Hero ── */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="text-center space-y-5"
      >
        {/* Animated X circle */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: 'spring', stiffness: 300 }}
          className="mx-auto w-28 h-28 bg-rose-100 dark:bg-rose-900/30 rounded-full flex items-center justify-center shadow-xl shadow-rose-500/20"
        >
          <XCircle className="w-14 h-14 text-rose-500" strokeWidth={1.5} />
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-2"
        >
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
            Payment Failed
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-base max-w-md mx-auto">
            Something went wrong with your payment. Your cart is safe — no money has been deducted.
          </p>
        </motion.div>
      </motion.div>

      {/* ── Info Card ── */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="bg-rose-50 dark:bg-rose-900/10 border border-rose-200 dark:border-rose-800/50 rounded-3xl p-6 space-y-4"
      >
        <h2 className="font-bold text-gray-900 dark:text-white text-base">What happened?</h2>
        <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
          {[
            'Payment was declined by your bank or payment provider.',
            'Network issue during the transaction.',
            'Razorpay session timed out.',
            'Insufficient balance or card limit exceeded.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-2 flex-shrink-0" />
              {item}
            </li>
          ))}
        </ul>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 pt-2 border-t border-rose-200 dark:border-rose-800/50">
          <strong>Note:</strong> If any amount was deducted, it will be automatically refunded within 5–7 business days.
        </p>
      </motion.div>

      {/* ── Action Buttons ── */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <Link
          to="/student/checkout"
          className="flex items-center justify-center gap-2 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl shadow-xl shadow-primary-500/25 transition-all active:scale-95"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Payment
        </Link>
        <Link
          to="/student/cart"
          className="flex items-center justify-center gap-2 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-white font-bold rounded-2xl transition-all active:scale-95"
        >
          <ShoppingCart className="w-4 h-4" />
          Back to Cart
        </Link>
        <Link
          to="/contact"
          className="flex items-center justify-center gap-2 py-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold rounded-2xl transition-all active:scale-95"
        >
          <Headphones className="w-4 h-4" />
          Get Support
        </Link>
      </motion.div>
    </div>
  );
}
