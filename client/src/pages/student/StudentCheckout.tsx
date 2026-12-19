import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { CheckoutAPI } from '../../api/checkout.api';
import { PaymentAPI } from '../../api/payment.api';
import {
  ShieldCheck, CreditCard, ChevronRight, Ticket,
  Loader2, Lock, Sparkles, X, AlertTriangle
} from 'lucide-react';
import { toast } from 'react-hot-toast';

// ── Razorpay types ────────────────────────────────────────────────────────────
declare global {
  interface Window {
    Razorpay: any;
  }
}

// ── Load Razorpay checkout script dynamically ─────────────────────────────────
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src    = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function StudentCheckout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();

  const cartItems = cart?.items || [];
  const cartTotal = (cart as any)?.subtotal || 0;

  const [couponCode, setCouponCode]         = useState('');
  const [appliedCoupon, setAppliedCoupon]   = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [processing, setProcessing]         = useState(false);
  const [paymentStage, setPaymentStage]     = useState<'idle' | 'creating' | 'opening' | 'verifying'>('idle');

  const gstAmount  = Math.round((cartTotal - discountAmount) * 0.18);
  const finalTotal = Math.max(0, cartTotal - discountAmount + gstAmount);

  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/student/projects');
    }
  }, [cartItems.length, navigate]);

  // ── Coupon handlers ────────────────────────────────────────────────────────
  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    try {
      setValidatingCoupon(true);
      const res = await CheckoutAPI.validateCoupon(couponCode, cartTotal);
      if (res.success && res.data) {
        setAppliedCoupon(res.data.coupon);
        setDiscountAmount(res.data.discount);
        toast.success('Coupon applied successfully!');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid or expired coupon');
      setAppliedCoupon(null);
      setDiscountAmount(0);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setAppliedCoupon(null);
    setDiscountAmount(0);
    toast.success('Coupon removed');
  };

  // ── Main Pay Now handler ───────────────────────────────────────────────────
  const handlePayNow = async () => {
    try {
      setProcessing(true);
      setPaymentStage('creating');

      // 1. Load Razorpay script
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error('Failed to load Razorpay. Please check your internet connection.');
        setProcessing(false);
        setPaymentStage('idle');
        return;
      }

      // 2. Create Razorpay order from backend (amount calculated server-side)
      const orderRes = await PaymentAPI.createOrder(
        appliedCoupon ? appliedCoupon.code : undefined
      );

      if (!orderRes.success) {
        throw new Error('Failed to create payment order');
      }

      const { razorpayOrderId, amount, currency, key } = orderRes.data;
      setPaymentStage('opening');

      // 3. Open Razorpay checkout modal
      const options = {
        key,
        amount,
        currency,
        order_id: razorpayOrderId,
        name:     'CodeCraft Projects',
        description: 'Academic Project Marketplace',
        image:    '/logo.png', // replace with actual logo URL if available
        theme: { color: '#6366f1' },

        handler: async (response: {
          razorpay_order_id:   string;
          razorpay_payment_id: string;
          razorpay_signature:  string;
        }) => {
          // 4. Payment success — verify signature on backend
          try {
            setPaymentStage('verifying');
            const verifyRes = await PaymentAPI.verifyPayment({
              razorpay_order_id:   response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature:  response.razorpay_signature,
              couponCode:          appliedCoupon ? appliedCoupon.code : undefined,
            });

            if (verifyRes.success) {
              await clearCart();
              const orderId = verifyRes.data.orderId;
              navigate(`/student/order-success/${orderId}`);
            } else {
              navigate('/student/order-failed');
            }
          } catch {
            navigate('/student/order-failed');
          }
        },

        modal: {
          ondismiss: () => {
            setProcessing(false);
            setPaymentStage('idle');
            toast('Payment cancelled. Your cart is intact.', { icon: '⚠️' });
          },
        },

        prefill: {
          name:  '',
          email: '',
        },
      };

      const rzp = new window.Razorpay(options);

      // Handle payment.failed event from Razorpay
      rzp.on('payment.failed', async (failResp: any) => {
        const { code, description } = failResp.error || {};
        await PaymentAPI.reportFailure(razorpayOrderId, code, description);
        setProcessing(false);
        setPaymentStage('idle');
        navigate('/student/order-failed');
      });

      rzp.open();
    } catch (err: any) {
      console.error('Payment error:', err);
      toast.error(err?.response?.data?.message || err?.message || 'Payment failed. Please try again.');
      setProcessing(false);
      setPaymentStage('idle');
    }
  };

  // ── Stage label for button ─────────────────────────────────────────────────
  const getButtonLabel = () => {
    switch (paymentStage) {
      case 'creating':   return 'Creating Order...';
      case 'opening':    return 'Opening Payment...';
      case 'verifying':  return 'Verifying Payment...';
      default:           return `Pay ₹${finalTotal.toLocaleString('en-IN')}`;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-500">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
              Secure Checkout
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1">
              <Lock className="w-3 h-3" /> 256-bit SSL encrypted · Powered by Razorpay
            </p>
          </div>
        </div>
        {/* Razorpay badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <Sparkles className="w-4 h-4 text-blue-500" />
          <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Razorpay Secured</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* ── Left Column: Order Items ── */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Order Review ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})
            </h2>
            <div className="space-y-4">
              {cartItems.map((item: any) => (
                <div
                  key={item.project._id || item.project.id}
                  className="flex gap-4 items-center p-4 rounded-xl border border-gray-100 dark:border-gray-800/50 bg-gray-50 dark:bg-gray-800/20"
                >
                  {item.project.thumbnail ? (
                    <img
                      src={item.project.thumbnail}
                      alt={item.project.title}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-black text-2xl flex-shrink-0">
                      {item.project.title?.charAt(0)}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base line-clamp-2">
                      {item.project.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {item.project.category?.name || 'Project'} · {item.project.course}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="px-2 py-0.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-md text-[10px] font-bold uppercase">
                        Instant Download
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {item.project.discountPrice && item.project.discountPrice < item.project.price ? (
                      <>
                        <p className="font-black text-lg text-gray-900 dark:text-white">
                          ₹{item.project.discountPrice.toLocaleString('en-IN')}
                        </p>
                        <p className="text-xs text-gray-400 line-through">
                          ₹{item.project.price.toLocaleString('en-IN')}
                        </p>
                      </>
                    ) : (
                      <p className="font-black text-lg text-gray-900 dark:text-white">
                        ₹{item.project.price?.toLocaleString('en-IN')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Security badge */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex-shrink-0">
              <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">Secure & Instant Access</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Your payment is secured by Razorpay. After successful payment, you get instant access to download the full source code. Supports UPI, Cards, Net Banking, and Wallets.
              </p>
            </div>
          </div>

          {/* Payment methods strip */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
              Accepted Payment Methods
            </p>
            <div className="flex flex-wrap gap-2">
              {['UPI', 'Visa', 'Mastercard', 'RuPay', 'Net Banking', 'Wallets'].map(m => (
                <span
                  key={m}
                  className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-semibold border border-gray-200 dark:border-gray-700"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right Column: Order Summary ── */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 sticky top-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Order Summary</h2>

            {/* Coupon */}
            <div className="mb-5">
              {!appliedCoupon ? (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Coupon code"
                      className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none transition-all uppercase tracking-widest"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={validatingCoupon || !couponCode.trim()}
                    className="px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-bold rounded-xl hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 transition-all"
                  >
                    {validatingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Ticket className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-sm font-black text-emerald-700 dark:text-emerald-300 tracking-widest">
                      {appliedCoupon.code}
                    </span>
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      — ₹{discountAmount} off
                    </span>
                  </div>
                  <button
                    onClick={handleRemoveCoupon}
                    className="text-rose-500 hover:text-rose-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Pricing breakdown */}
            <div className="space-y-3 mb-5">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>Subtotal ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  ₹{cartTotal.toLocaleString('en-IN')}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-sm font-bold text-emerald-500">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>−₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                <span>GST (18%)</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  ₹{gstAmount.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="h-px bg-gray-200 dark:bg-gray-800 w-full my-2" />

              <div className="flex justify-between items-center">
                <span className="text-base font-bold text-gray-900 dark:text-white">Grand Total</span>
                <span className="text-2xl font-black text-primary-500">
                  ₹{finalTotal.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Pay Now button */}
            <button
              onClick={handlePayNow}
              disabled={processing || cartItems.length === 0}
              className="w-full flex items-center justify-center gap-2 py-4 bg-primary-600 hover:bg-primary-700 disabled:opacity-70 disabled:cursor-not-allowed text-white font-black text-base rounded-xl shadow-xl shadow-primary-500/25 transition-all active:scale-[0.98]"
            >
              {processing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  {getButtonLabel()}
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  {getButtonLabel()}
                  <ChevronRight className="w-5 h-5" />
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-gray-400 dark:text-gray-500 mt-3">
              By clicking Pay, you agree to our Terms. Payment is processed securely by Razorpay.
            </p>

            {/* Trust badges */}
            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-center gap-4">
              <div className="flex flex-col items-center gap-1">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">256-bit SSL</span>
              </div>
              <div className="w-px h-8 bg-gray-200 dark:bg-gray-700" />
              <div className="flex flex-col items-center gap-1">
                <Lock className="w-5 h-5 text-primary-500" />
                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">PCI DSS</span>
              </div>
              <div className="w-px h-8 bg-gray-200 dark:bg-gray-700" />
              <div className="flex flex-col items-center gap-1">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">Instant Access</span>
              </div>
            </div>
          </div>

          {/* Cancellation policy */}
          <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
              Digital products are non-refundable once downloaded. Please review project details before purchasing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
