import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2, Download, ShoppingBag, ArrowRight,
  Package, Sparkles, Receipt, Copy, Check
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import authApi from '../../api/auth.api';

interface OrderDetails {
  _id: string;
  totalAmount: number;
  paymentMethod: string;
  transactionId?: string;
  projects: { projectId: string; title: string; price: number }[];
  createdAt: string;
}

export default function OrderSuccess() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate    = useNavigate();
  const [order, setOrder]       = useState<OrderDetails | null>(null);
  const [loading, setLoading]   = useState(true);
  const [copied, setCopied]     = useState<'orderId' | 'txnId' | null>(null);

  useEffect(() => {
    if (!orderId) {
      navigate('/student/dashboard');
      return;
    }
    authApi
      .get(`/student/orders`)
      .then(res => {
        const orders: OrderDetails[] = res.data?.data || res.data?.orders || [];
        const found = orders.find((o: OrderDetails) => o._id === orderId);
        setOrder(found || null);
      })
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId, navigate]);

  const copyToClipboard = (text: string, type: 'orderId' | 'txnId') => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(type);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(null), 2000);
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Loading order details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 space-y-8">
      {/* ── Success Hero ── */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        className="text-center space-y-4"
      >
        {/* Animated checkmark */}
        <div className="relative mx-auto w-28 h-28">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 300 }}
            className="w-28 h-28 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center shadow-xl shadow-emerald-500/20"
          >
            <CheckCircle2 className="w-14 h-14 text-emerald-500" strokeWidth={1.5} />
          </motion.div>
          {/* Orbiting sparkle */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0"
          >
            <Sparkles className="absolute -top-1 right-2 w-5 h-5 text-amber-400" />
          </motion.div>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
            Payment Successful! 🎉
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2 text-base">
            Your order has been confirmed. You can now download your projects instantly.
          </p>
        </motion.div>
      </motion.div>

      {/* ── Order Details Card ── */}
      {order && (
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-6 space-y-5 shadow-xl"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-gray-800">
            <div className="p-2 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400">
              <Receipt className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Order Details</h2>
          </div>

          {/* IDs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Order ID</p>
              <div className="flex items-center gap-2">
                <code className="text-xs font-mono text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-lg truncate max-w-[160px]">
                  {order._id}
                </code>
                <button
                  onClick={() => copyToClipboard(order._id, 'orderId')}
                  className="text-gray-400 hover:text-primary-500 transition-colors"
                >
                  {copied === 'orderId' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {order.transactionId && (
              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Payment ID</p>
                <div className="flex items-center gap-2">
                  <code className="text-xs font-mono text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-lg truncate max-w-[160px]">
                    {order.transactionId}
                  </code>
                  <button
                    onClick={() => copyToClipboard(order.transactionId!, 'txnId')}
                    className="text-gray-400 hover:text-primary-500 transition-colors"
                  >
                    {copied === 'txnId' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Amount Paid</p>
              <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                ₹{order.totalAmount?.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Date</p>
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric',
                  hour: '2-digit', minute: '2-digit',
                })}
              </p>
            </div>
          </div>

          {/* Purchased Projects */}
          {order.projects?.length > 0 && (
            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Package className="w-4 h-4 text-primary-500" /> Purchased Projects
              </h3>
              <div className="space-y-2">
                {order.projects.map((proj, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between py-2.5 px-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-black text-sm flex-shrink-0">
                        {proj.title?.charAt(0)}
                      </div>
                      <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-1">
                        {proj.title}
                      </span>
                    </div>
                    <span className="text-sm font-bold text-primary-600 dark:text-primary-400 flex-shrink-0 ml-2">
                      ₹{proj.price?.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* ── Action Buttons ── */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <Link
          to="/student/downloads"
          className="flex-1 flex items-center justify-center gap-2 py-4 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-2xl shadow-xl shadow-primary-500/25 transition-all active:scale-95"
        >
          <Download className="w-5 h-5" />
          Go to My Downloads
        </Link>
        <Link
          to="/projects"
          className="flex-1 flex items-center justify-center gap-2 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-800 dark:text-white font-bold rounded-2xl transition-all active:scale-95"
        >
          <ShoppingBag className="w-5 h-5" />
          Continue Shopping
          <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>

      {/* ── Support note ── */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center text-xs text-gray-400 dark:text-gray-500"
      >
        An order confirmation will be sent to your registered email. Need help?{' '}
        <Link to="/contact" className="text-primary-500 hover:underline font-semibold">
          Contact Support
        </Link>
      </motion.p>
    </div>
  );
}
