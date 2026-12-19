import { ShoppingCart, Trash2, ArrowRight, ShieldCheck, Package, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useCart } from '../../contexts/CartContext';

export default function StudentCart() {
  const { cart, removeFromCart, clearCart, loading } = useCart();
  const navigate = useNavigate();

  const items = cart?.items || [];
  
  const handleRemove = async (projectId: string) => {
    try {
      await removeFromCart(projectId);
      toast.success('Item removed from cart');
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  const handleClear = async () => {
    try {
      await clearCart();
      toast.success('Cart cleared');
    } catch (err) {
      toast.error('Failed to clear cart');
    }
  };

  const handleCheckout = () => {
    navigate('/student/checkout');
  };

  const cartSubtotal = (cart as any)?.subtotal || 0;
  const cartGst      = (cart as any)?.gstAmount || 0;
  const cartTotal    = (cart as any)?.grandTotal || 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              My Shopping Cart
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Review your academic source code selections before checkout
            </p>
          </div>
        </div>

        {items.length > 0 && (
          <button
            onClick={handleClear}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear Cart</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse"></div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-500 flex items-center justify-center mx-auto">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Your Cart is Empty</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Add projects to your cart to proceed with instant source code download.
            </p>
          </div>
          <Link
            to="/student/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all"
          >
            <span>Explore Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div
                key={item.project._id}
                className="p-5 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  {item.project.thumbnail ? (
                    <img
                      src={item.project.thumbnail}
                      alt={item.project.title}
                      className="w-20 h-20 object-cover rounded-xl flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0 text-blue-500">
                      <Package className="w-8 h-8" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-900 dark:text-white text-base truncate">
                      {item.project.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-medium">
                      Instant ZIP Download + Docs
                    </p>
                    <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                      ₹{item.price.toLocaleString()}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleRemove(item.project._id)}
                  className="p-2.5 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          {/* Order Summary Side Card */}
          <div className="p-6 rounded-2xl bg-white/80 dark:bg-[#151518]/80 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-lg space-y-6 h-fit">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-800 pb-3">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400 font-medium">
                <span>Subtotal ({items.length} items)</span>
                <span className="font-bold text-gray-900 dark:text-white">₹{cartSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-400 font-medium">
                <span>GST (18%)</span>
                <span className="font-bold text-gray-900 dark:text-white">₹{cartGst.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-3 border-t border-gray-200 dark:border-gray-800 flex justify-between text-base font-extrabold text-gray-900 dark:text-white">
                <span>Total Amount</span>
                <span className="text-blue-600 dark:text-blue-400">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={items.length === 0}
              className="w-full flex items-center justify-center gap-2 py-3 bg-primary-500 hover:bg-primary-600 text-white font-bold rounded-xl transition-colors disabled:opacity-50"
            >
              <span>Proceed to Checkout</span>
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs text-gray-500 font-medium justify-center pt-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>100% Encrypted & Instant Access Guarantee</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
