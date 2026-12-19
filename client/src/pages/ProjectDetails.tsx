import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Star, Heart, ShoppingBag, ArrowLeft, CheckCircle2, 
  Download, Code, ShieldCheck, FileText, Zap, Sparkles, Share2, Award, Clock
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { ProjectsAPI, type Project } from '../api/projects.api';
import { SearchAPI } from '../api/search.api';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';
import { useRequireAuth } from '../hooks/useRequireAuth';
import ProjectCard from '../components/ui/ProjectCard';
import { SimilarProjects } from '../components/recommendations/SimilarProjects';
import { StudentsAlsoBought } from '../components/recommendations/StudentsAlsoBought';
import { RecentlyViewedProjects } from '../components/recommendations/RecentlyViewedProjects';

export default function ProjectDetails() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.startsWith('/student') ? '/student/projects' : '/projects';
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [addingCart, setAddingCart] = useState<boolean>(false);
  const [buyingNow, setBuyingNow] = useState<boolean>(false);
  const [activeImage, setActiveImage] = useState<string>('');
  const [relatedProjects, setRelatedProjects] = useState<Project[]>([]);
  
  const requireAuth = useRequireAuth();
  const { addToCart, isInCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  
  const inWishlist = project ? isInWishlist(project._id) : false;
  const inCart = project ? isInCart(project._id) : false;

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    ProjectsAPI.getProjectBySlug(slug)
      .then((data) => {
        setProject(data);
        setActiveImage(data.thumbnail);

        // Record project view in MongoDB RecentlyViewed & increment views
        if (data._id) {
          SearchAPI.recordProjectView(data._id).catch(() => {});
        }
        
        // Fetch 6 related projects
        ProjectsAPI.getRelatedProjects(slug, 6)
          .then((relatedData) => setRelatedProjects(relatedData))
          .catch((err) => console.error('Failed to fetch related projects', err));
      })
      .catch((err) => {
        console.error('Failed to fetch project details', err);
        toast.error('Project not found');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug]);

  const handleAddToCart = async () => {
    if (!project) return;
    if (!requireAuth()) return;
    const projectId = project._id || (project as any).id;
    try {
      setAddingCart(true);
      await addToCart(projectId);
      toast.success('Project added to cart');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAddingCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!project) return;
    if (!requireAuth()) return;
    const projectId = project._id || (project as any).id;
    try {
      setBuyingNow(true);
      await addToCart(projectId);
      navigate('/student/checkout');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to process Buy Now');
    } finally {
      setBuyingNow(false);
    }
  };

  const handleWishlistToggle = async () => {
    if (!project) return;
    if (!requireAuth()) return;
    const projectId = project._id || (project as any).id;
    try {
      if (inWishlist) {
        await removeFromWishlist(projectId);
        toast.success('Removed from Wishlist');
      } else {
        await addToWishlist(projectId);
        toast.success('Saved to Wishlist');
      }
    } catch (err) {
      toast.error('Failed to update Wishlist');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse space-y-8">
        <div className="h-6 w-32 bg-[#EAE4D9] rounded"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-96 bg-[#EAE4D9] rounded-xl"></div>
            <div className="h-10 w-3/4 bg-[#EAE4D9] rounded"></div>
            <div className="h-48 bg-[#EAE4D9] rounded-xl"></div>
          </div>
          <div className="space-y-6">
            <div className="h-96 bg-[#EAE4D9] rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-md mx-auto my-20 p-8 text-center border border-[#DDD7CE] bg-[#FFFCF8] rounded-2xl space-y-4">
        <h2 className="font-serif text-2xl font-medium text-[#1A1D1A]">Project Not Found</h2>
        <p className="text-xs text-[#6B6F68]">
          The requested project might have been moved, renamed, or archived.
        </p>
        <Link
          to={basePath}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] font-medium text-xs transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </Link>
      </div>
    );
  }

  const price = project.discountPrice !== null && project.discountPrice !== undefined ? project.discountPrice : project.price;
  const categoryName = typeof project.category === 'object' ? project.category?.name : project.category;

  return (
    <div className="min-h-screen py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Button & Breadcrumbs */}
        <div className="flex items-center justify-between pb-2 border-b border-[#EAE4D9]">
          <Link
            to={basePath}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#6B6F68] hover:text-[#243B36] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Project Catalog
          </Link>

          <button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success('Project link copied to clipboard!');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFCF8] border border-[#DDD7CE] text-[#243B36] text-xs font-medium hover:bg-[#F2EDE4] transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-[#C87941]" /> Share
          </button>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Preview & Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Main Thumbnail Showcase & Gallery */}
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden border border-[#DDD7CE] bg-[#EFE9DF] shadow-[0_4px_20px_rgba(0,0,0,0.03)] group">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={project.title}
                    className="w-full h-80 sm:h-96 object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="w-full h-80 sm:h-96 bg-[#E8E2D6] flex items-center justify-center text-[#243B36]/60">
                    <Code className="w-20 h-20 opacity-40" />
                  </div>
                )}
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="px-3 py-1 rounded-md bg-[#243B36]/90 backdrop-blur-sm text-[#F7F4EF] font-semibold text-xs tracking-wider uppercase">
                    {categoryName || 'Project'}
                  </span>
                  {project.isFeatured && (
                    <span className="px-3 py-1 rounded-md bg-[#C87941] text-white font-medium text-xs flex items-center gap-1 shadow-xs">
                      <Zap className="w-3.5 h-3.5" /> Featured
                    </span>
                  )}
                </div>
              </div>

              {/* Gallery Thumbnails */}
              {((project.gallery?.length ?? 0) > 0 || project.thumbnail) && (
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {[project.thumbnail, ...(project.gallery || [])].filter(Boolean).map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(imgUrl)}
                      className={`relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        activeImage === imgUrl ? 'border-[#243B36] shadow-sm' : 'border-transparent hover:border-[#DDD7CE] opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} alt="Gallery thumbnail" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Metadata */}
            <div className="space-y-3.5">
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1A1D1A] tracking-tight leading-tight">
                {project.title}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#6B6F68]">
                <div className="flex items-center gap-1 bg-[#F7F0E6] text-[#935418] border border-[#E8DAC5] px-2.5 py-1 rounded-md">
                  <Star className="w-3.5 h-3.5 fill-[#C87941] text-[#C87941]" />
                  <span className="font-bold ml-0.5">{project.rating && project.rating > 0 ? project.rating.toFixed(1) : 'New'}</span>
                  <span className="text-[#8A918A]">({project.reviewCount || 0} reviews)</span>
                </div>
                <div className="flex items-center gap-1 bg-[#FFFCF8] border border-[#DDD7CE] px-2.5 py-1 rounded-md">
                  <Download className="w-3.5 h-3.5 text-[#3B7A57]" />
                  <span>{project.downloads || 0} Downloads</span>
                </div>
                {project.course && (
                  <div className="flex items-center gap-1 bg-[#FFFCF8] border border-[#DDD7CE] px-2.5 py-1 rounded-md">
                    <Award className="w-3.5 h-3.5 text-[#243B36]" />
                    <span>{project.course}</span>
                  </div>
                )}
                {project.difficulty && (
                  <div className="flex items-center gap-1 bg-[#FFFCF8] border border-[#DDD7CE] px-2.5 py-1 rounded-md">
                    <Clock className="w-3.5 h-3.5 text-[#C87941]" />
                    <span>{project.difficulty} Level</span>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="bg-[#FFFCF8] rounded-xl border border-[#DDD7CE] p-6 sm:p-8 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
              <h3 className="font-serif text-lg font-medium text-[#1A1D1A] flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#C87941]" /> Project Overview & Objective
              </h3>
              <p className="text-sm text-[#4A4F4A] leading-relaxed whitespace-pre-line">
                {project.description || 'Full source code package with database schema, documentation, setup guide, and project report.'}
              </p>
            </div>

            {/* Technologies Used */}
            {project.technologies && project.technologies.length > 0 && (
              <div className="bg-[#FFFCF8] rounded-xl border border-[#DDD7CE] p-6 sm:p-8 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                <h3 className="font-serif text-lg font-medium text-[#1A1D1A] flex items-center gap-2">
                  <Code className="w-4 h-4 text-[#243B36]" /> Technical Stack & Libraries
                </h3>
                <div className="flex flex-wrap gap-2 pt-1">
                  {project.technologies.map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-md bg-[#F4EFE6] text-[#243B36] font-medium text-xs border border-[#DDD7CE]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Key Features */}
            {project.features && project.features.length > 0 && (
              <div className="bg-[#FFFCF8] rounded-xl border border-[#DDD7CE] p-6 sm:p-8 space-y-3 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                <h3 className="font-serif text-lg font-medium text-[#1A1D1A] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#C87941]" /> Core Modules & Capabilities
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {project.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-[#2C312C] bg-[#F7F4EF] p-2.5 rounded-lg border border-[#EAE4D9]">
                      <CheckCircle2 className="w-4 h-4 text-[#3B7A57] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Pricing & Buy Card */}
          <div className="space-y-6">
            <div className="bg-[#FFFCF8] rounded-xl border border-[#DDD7CE] p-6 sm:p-8 space-y-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] sticky top-24">
              {/* Price section */}
              <div className="space-y-1">
                <span className="text-[11px] font-semibold text-[#8F5529] uppercase tracking-wider">License & Access</span>
                <div className="flex items-baseline gap-3">
                  <span className="font-serif text-3xl font-medium text-[#243B36]">
                    ₹{price.toLocaleString()}
                  </span>
                  {project.discountPrice && (
                    <span className="text-sm text-[#8A918A] line-through">
                      ₹{project.price.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2.5">
                <button
                  onClick={handleBuyNow}
                  disabled={buyingNow}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#243B36] hover:bg-[#1A2E2A] disabled:opacity-50 text-[#F7F4EF] font-medium text-sm transition-all shadow-xs cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-[#C87941]" />
                  <span>{buyingNow ? 'Processing...' : 'Instant Checkout (Buy Now)'}</span>
                </button>

                <button
                  onClick={handleAddToCart}
                  disabled={addingCart || inCart}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border font-medium text-xs transition-all cursor-pointer ${
                    inCart
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800 cursor-not-allowed'
                      : 'border-[#DDD7CE] bg-[#F7F4EF] hover:bg-[#EAE4D9] text-[#243B36]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{addingCart ? 'Adding...' : inCart ? '✓ Already in Cart' : 'Add to Cart'}</span>
                </button>

                <button
                  onClick={handleWishlistToggle}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg border border-[#DDD7CE] bg-[#FFFCF8] hover:bg-[#F7F4EF] text-[#525852] font-medium text-xs transition-colors cursor-pointer"
                >
                  <Heart className={`w-3.5 h-3.5 ${inWishlist ? 'fill-[#C87941] text-[#C87941]' : 'text-[#6B6F68]'}`} />
                  <span>{inWishlist ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
                </button>
              </div>

              {/* What's included checklist */}
              <div className="pt-4 border-t border-[#EAE4D9] space-y-3">
                <h4 className="text-[11px] font-semibold text-[#243B36] uppercase tracking-wider">
                  Deliverables in Package:
                </h4>
                <ul className="space-y-2 text-xs text-[#525852]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3B7A57]" /> Verified Full Source Code (ZIP & Git)
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3B7A57]" /> Database Schema & Mock Seed Script
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3B7A57]" /> IEEE Report & PPT Presentation Deck
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#3B7A57]" /> Step-by-Step Environment Setup Guide
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#C87941]" /> Lifetime Re-Download Access
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Related Projects Section */}
        {relatedProjects.length > 0 && (
          <div className="pt-10 border-t border-[#DDD7CE]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-serif text-2xl font-medium text-[#1A1D1A]">Related Projects</h2>
                <p className="text-xs text-[#6B6F68] mt-1">Other projects in the same branch or technology domain</p>
              </div>
              <Link to={basePath} className="text-xs font-medium text-[#C87941] hover:text-[#B56A35] transition-colors">
                View all projects →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProjects.map((p: any, index: number) => (
                <ProjectCard key={p._id || p.id} project={p} index={index} />
              ))}
            </div>
          </div>
        )}

        {/* AI Recommendation Modules */}
        {project && (
          <div className="space-y-4 pt-6 border-t border-[#DDD7CE]">
            <SimilarProjects projectId={project._id} limit={6} />
            <StudentsAlsoBought projectId={project._id} limit={6} />
            <RecentlyViewedProjects limit={6} />
          </div>
        )}
      </div>
    </div>
  );
}
