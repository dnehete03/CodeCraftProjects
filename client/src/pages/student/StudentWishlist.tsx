
import { Heart, ShoppingBag, Trash2, ArrowRight, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useWishlist } from '../../contexts/WishlistContext';
import { useCart } from '../../contexts/CartContext';

export default function StudentWishlist() {
  const { wishlist, removeFromWishlist, loading } = useWishlist();
  const { addToCart } = useCart();
  const items = wishlist?.projects || [];

  const handleRemove = async (projectId: string) => {
    try {
      await removeFromWishlist(projectId);
      toast.success('Removed from wishlist');
    } catch (err) {
      toast.error('Failed to remove item');
    }
  };

  const handleAddToCart = async (projectId: string) => {
    try {
      await addToCart(projectId);
      toast.success('Added to cart!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-pink-500/10 text-pink-500">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              My Saved Wishlist
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Projects you have bookmarked for future learning
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-pink-500/10 text-pink-600 dark:text-pink-400 text-xs font-bold">
          {items.length} Saved
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse"></div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-3xl space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-pink-500/10 text-pink-500 flex items-center justify-center mx-auto">
            <Heart className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Your Wishlist is Empty</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Explore academic projects and save items to your wishlist.
            </p>
          </div>
          <Link
            to="/student/projects"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-lg shadow-blue-500/25 transition-all"
          >
            <span>Browse Marketplace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const price = item.discountPrice !== null && item.discountPrice !== undefined ? item.discountPrice : item.price;
            const categoryName = typeof item.category === 'object' ? item.category?.name : item.category;

            return (
              <div
                key={item._id}
                className="group p-5 rounded-2xl bg-white/70 dark:bg-[#151518]/70 backdrop-blur-xl border border-gray-200/70 dark:border-gray-800/70 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <Link to={`/projects/${item.slug || item._id}`} className="block">
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-full h-40 object-cover rounded-xl mb-4 group-hover:scale-102 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-40 rounded-xl bg-gradient-to-br from-blue-500/10 to-indigo-500/10 flex items-center justify-center mb-4">
                        <Package className="w-10 h-10 text-blue-500/40" />
                      </div>
                    )}
                  </Link>

                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="px-2.5 py-1 rounded-md bg-blue-500/10 text-blue-600 dark:text-blue-400 font-semibold">
                      {categoryName || 'Project'}
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                      ₹{price.toLocaleString()}
                    </span>
                  </div>

                  <Link to={`/projects/${item.slug || item._id}`}>
                    <h3 className="font-bold text-gray-900 dark:text-white line-clamp-2 text-base hover:text-blue-600 transition-colors">
                      {item.title}
                    </h3>
                  </Link>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center gap-3">
                  <button
                    onClick={() => handleAddToCart(item._id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    onClick={() => handleRemove(item._id)}
                    className="p-2.5 rounded-xl border border-rose-200 dark:border-rose-900/50 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                    title="Remove from Wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
