import { motion } from 'framer-motion';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Star, Heart, Eye, ShoppingCart, TrendingUp, Zap, User, Download, Share2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import type { Project } from '../../api/projects.api';
import { useCart } from '../../contexts/CartContext';
import { useWishlist } from '../../contexts/WishlistContext';
import { useRequireAuth } from '../../hooks/useRequireAuth';

interface ProjectCardProps {
  project: Project;
  index: number;
  variant?: 'default' | 'compact' | 'horizontal';
}

export default function ProjectCard({ project, index, variant = 'default' }: ProjectCardProps) {
  const navigate = useNavigate();
  const requireAuth = useRequireAuth();
  const { isInCart, addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const discount = project.discountPrice
    ? Math.round(((project.price - project.discountPrice) / project.price) * 100)
    : 0;

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/projects/${project.slug}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: project.title,
          text: project.description,
          url,
        });
      } catch (err) {
        console.log('Share canceled or failed', err);
      }
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard!');
    }
  };

  const projectId = project._id || (project as any).id;

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!requireAuth()) return;
    try {
      if (isInWishlist(projectId)) {
        await removeFromWishlist(projectId);
        toast.success('Removed from Wishlist');
      } else {
        await addToWishlist(projectId);
        toast.success('Added to Wishlist');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!requireAuth()) return;
    try {
      await addToCart(projectId);
      toast.success('Added to Cart');
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Failed to add to cart';
      toast.error(msg);
    }
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!requireAuth()) return;
    navigate(`${basePath}/${project.slug}`);
  };

  const location = useLocation();
  const basePath = location.pathname.startsWith('/student') ? '/student/projects' : '/projects';

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { delay: index * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
    },
  };

  if (variant === 'horizontal') {
    return (
      <motion.div
        variants={cardVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        className="group flex gap-4 bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/50 rounded-xl p-3 shadow-xs hover:shadow-md transition-all duration-300"
      >
        {/* Thumbnail */}
        <div className="w-28 h-28 flex-shrink-0 rounded-lg bg-[#EAE4D9] flex items-center justify-center overflow-hidden border border-[#DDD7CE]">
          {project.thumbnail ? (
            <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover" />
          ) : (
            <span className="font-serif text-[#243B36]/70 text-3xl font-medium">{project.title.charAt(0)}</span>
          )}
        </div>
        <div className="flex-1 min-w-0 py-1">
          <Link to={`${basePath}/${project.slug}`}>
            <h4 className="font-serif font-medium text-[#1A1D1A] text-sm truncate mb-1 hover:text-[#243B36] transition-colors">{project.title}</h4>
          </Link>
          <div className="flex items-center gap-1 mb-2">
            <Star className="w-3.5 h-3.5 text-[#C87941] fill-[#C87941]" />
            <span className="text-xs font-semibold text-[#1A1D1A]">{project.rating}</span>
            <span className="text-xs text-[#6B6F68]">({project.reviewCount})</span>
          </div>
          <div className="flex items-center gap-2">
            {project.discountPrice ? (
              <>
                <span className="text-sm font-semibold text-[#243B36]">₹{project.discountPrice}</span>
                <span className="text-xs text-[#8A918A] line-through">₹{project.price}</span>
              </>
            ) : (
              <span className="text-sm font-semibold text-[#243B36]">₹{project.price}</span>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      className="group relative bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/50 rounded-xl overflow-hidden shadow-xs hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col h-full"
    >
      {/* ── Thumbnail ── */}
      <div className="relative overflow-hidden aspect-[16/10] bg-[#EFE9DF] border-b border-[#EBE4D8]">
        {project.thumbnail ? (
          <img
            src={project.thumbnail}
            alt={project.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full bg-[#EAE4D9] flex items-center justify-center">
            <div className="text-center">
              <span className="font-serif text-[#243B36]/70 text-4xl font-normal">{project.title.charAt(0)}</span>
              <p className="text-[#6B6F68] text-xs mt-1 font-medium">{project.technologies[0]}</p>
            </div>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
          {project.isTrending && (
            <span className="px-2 py-0.5 bg-[#C87941] text-white text-[10px] font-medium rounded uppercase tracking-wider flex items-center gap-1 shadow-xs">
              <TrendingUp className="w-3 h-3" /> Trending
            </span>
          )}
          {project.isFeatured && (
            <span className="px-2 py-0.5 bg-[#243B36] text-[#F7F4EF] text-[10px] font-medium rounded uppercase tracking-wider flex items-center gap-1 shadow-xs">
              <Zap className="w-3 h-3 text-[#C87941]" /> Featured
            </span>
          )}
          {project.isNew && (
            <span className="px-2 py-0.5 bg-[#3B7A57] text-white text-[10px] font-medium rounded uppercase tracking-wider shadow-xs">
              New
            </span>
          )}
        </div>

        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-[#B04040] text-white text-[10px] font-semibold rounded shadow-xs">
            -{discount}%
          </div>
        )}

        {/* Hover Quick Actions */}
        <div className="absolute inset-0 bg-[#17221F]/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2.5">
          <Link
            to={`${basePath}/${project.slug}`}
            className="w-9 h-9 rounded-lg bg-[#FFFCF8] flex items-center justify-center text-[#1A1D1A] hover:bg-[#F7F4EF] transition-colors shadow-sm"
            aria-label="View details"
          >
            <Eye className="w-4 h-4 text-[#243B36]" />
          </Link>
          <button
            onClick={handleWishlist}
            className={`w-9 h-9 rounded-lg transition-all duration-200 flex items-center justify-center shadow-sm ${
              isInWishlist(projectId) ? 'bg-[#C87941] text-white' : 'bg-[#FFFCF8] text-[#1A1D1A] hover:bg-[#F7F4EF]'
            }`}
            title={isInWishlist(projectId) ? 'Remove from Wishlist' : 'Add to Wishlist'}
          >
            <Heart className={`w-4 h-4 ${isInWishlist(projectId) ? 'fill-white' : 'text-[#243B36]'}`} />
          </button>
          <button
            onClick={handleShare}
            className="w-9 h-9 rounded-lg bg-[#FFFCF8] flex items-center justify-center text-[#243B36] hover:bg-[#F7F4EF] transition-colors shadow-sm"
            aria-label="Share project"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          {/* Tech Badges */}
          <div className="flex flex-wrap items-center gap-1.5 mb-2 min-h-[26px]">
            {project.technologies.slice(0, 3).map((tech) => (
              <span key={tech} className="px-2 py-0.5 bg-[#F2EDE4] border border-[#DDD7CE] text-[#243B36] text-[10px] font-medium rounded">
                {tech}
              </span>
            ))}
            {project.difficulty && (
              <span className={`px-2 py-0.5 text-[10px] font-medium rounded border ${
                project.difficulty === 'Beginner'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : project.difficulty === 'Intermediate'
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}>
                {project.difficulty}
              </span>
            )}
          </div>

          {/* Title */}
          <Link to={`${basePath}/${project.slug}`} className="block">
            <h3 className="font-serif text-base font-medium text-[#1A1D1A] leading-snug line-clamp-2 min-h-[44px] group-hover:text-[#243B36] transition-colors">
              {project.title}
            </h3>
          </Link>

          {/* Description */}
          <p className="text-xs text-[#5D635D] line-clamp-2 leading-relaxed min-h-[32px] mt-1">
            {project.description}
          </p>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mt-2.5 min-h-[20px]">
            {project.rating && project.rating > 0 ? (
              <>
                <div className="flex items-center gap-0.5 text-[#C87941]">
                  <Star className="w-3.5 h-3.5 fill-[#C87941]" />
                  <span className="text-xs font-semibold text-[#1A1D1A] ml-1">{project.rating.toFixed(1)}</span>
                </div>
                <span className="text-xs text-[#8A918A]">({project.reviewCount || 0})</span>
              </>
            ) : (
              <span className="text-xs text-[#8A918A] italic">New project</span>
            )}
          </div>

          {/* Stats & Author */}
          <div className="flex items-center justify-between text-xs text-[#6B6F68] mt-3 pt-2.5 border-t border-[#EBE4D8]">
            <div className="flex items-center gap-3">
              {project.purchaseCount && project.purchaseCount > 0 ? (
                <span className="flex items-center gap-1" title="Sales">
                  <TrendingUp className="w-3 h-3 text-[#243B36]" /> {project.purchaseCount} sold
                </span>
              ) : null}
              {project.downloads && project.downloads > 0 ? (
                <span className="flex items-center gap-1" title="Downloads">
                  <Download className="w-3 h-3 text-[#3B7A57]" /> {project.downloads}
                </span>
              ) : null}
            </div>
            <div className="flex items-center gap-1">
              <User className="w-3 h-3 text-[#8A918A]" />
              <span className="truncate max-w-[85px]">{project.developer?.name || 'CodeCraft'}</span>
            </div>
          </div>
        </div>

        {/* Price & Action CTA */}
        <div className="pt-3 border-t border-[#EBE4D8] flex items-center justify-between gap-2 mt-auto">
          {/* Price */}
          <div className="flex flex-col justify-center min-w-0 shrink-0">
            <span className="text-base font-semibold text-[#243B36] tracking-tight leading-none">
              ₹{project.discountPrice ?? project.price}
            </span>
            {project.discountPrice ? (
              <span className="text-[11px] font-normal text-[#8A918A] line-through leading-none mt-1">
                ₹{project.price}
              </span>
            ) : null}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={handleAddToCart}
              disabled={isInCart(projectId)}
              className={`w-8 h-8 rounded-lg transition-all flex items-center justify-center shrink-0 cursor-pointer ${
                isInCart(projectId)
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-700 cursor-not-allowed'
                  : 'bg-[#F4EFE6] border border-[#DDD7CE] hover:bg-[#EAE4D9] text-[#243B36]'
              }`}
              aria-label={isInCart(projectId) ? 'In cart' : 'Add to cart'}
              title={isInCart(projectId) ? 'Already in cart' : 'Add to Cart'}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleBuyNow}
              className="px-3.5 py-1.5 bg-[#243B36] hover:bg-[#1B2F2A] active:scale-[0.98] text-[#F7F4EF] text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              aria-label={`Buy ${project.title} now`}
            >
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
