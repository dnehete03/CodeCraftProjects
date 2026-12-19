import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import authApi from '../../api/auth.api';

interface Banner {
  _id: string;
  title: string;
  subtitle?: string;
  description?: string;
  buttonText?: string;
  buttonLink?: string;
  image?: string;
  status: 'active' | 'inactive';
  displayOrder: number;
}

export default function HomepageBanner() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveBanners();
  }, []);

  const fetchActiveBanners = async () => {
    try {
      setLoading(true);
      const res = await authApi.get('/banners').then((r) => r.data);
      if (res.success && Array.isArray(res.data) && res.data.length > 0) {
        setBanners(res.data);
      }
    } catch {
      // Ignore if no banners available
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [banners.length]);

  if (loading || banners.length === 0) return null;

  const banner = banners[currentIndex];
  const hasText = Boolean(banner.title || banner.description || banner.subtitle);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#17221F] via-[#243B36] to-[#121A18] text-[#F7F4EF] border border-[#344E48] shadow-xl">
        {banner.image && !hasText ? (
          /* Full Image Banner Mode */
          <Link to={banner.buttonLink || '/projects'} className="block w-full group">
            <img
              src={banner.image}
              alt={banner.title || 'CodeCraft Promotional Banner'}
              className="w-full h-auto max-h-[380px] object-contain rounded-2xl transition-transform duration-300 group-hover:scale-[1.005]"
            />
          </Link>
        ) : (
          /* Responsive Split Layout Mode */
          <div className="grid grid-cols-1 md:grid-cols-12 items-center p-6 md:p-8 gap-6 md:gap-8">
            {/* Text & Call to Action */}
            <div className={`${banner.image ? 'md:col-span-6 lg:col-span-5' : 'md:col-span-12'} space-y-4`}>
              {banner.subtitle && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#C87941]/20 border border-[#C87941]/40 text-[#EAE4D9] text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[#C87941]" />
                  {banner.subtitle}
                </span>
              )}

              {banner.title && (
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white leading-tight">
                  {banner.title}
                </h2>
              )}

              {banner.description && (
                <p className="text-sm text-[#DDD7CE] font-normal leading-relaxed">
                  {banner.description}
                </p>
              )}

              {banner.buttonText && banner.buttonLink && (
                <div className="pt-2">
                  <Link
                    to={banner.buttonLink}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#C87941] hover:bg-[#B56A35] text-white font-medium text-xs rounded-xl transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98]"
                  >
                    <span>{banner.buttonText}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>

            {/* Banner Image Container */}
            {banner.image && (
              <div className="md:col-span-6 lg:col-span-7 flex justify-center items-center w-full">
                <div className="w-full overflow-hidden rounded-xl bg-[#121A18]/60 border border-[#344E48]/80 p-1 shadow-inner">
                  <img
                    src={banner.image}
                    alt={banner.title || 'Banner Graphic'}
                    className="w-full h-auto max-h-[300px] md:max-h-[340px] rounded-lg object-contain block mx-auto"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Carousel indicators & navigation controls */}
        {banners.length > 1 && (
          <div className="absolute bottom-3 right-4 flex items-center gap-2 bg-[#121A18]/80 backdrop-blur-md px-3 py-1 rounded-full border border-[#344E48]">
            <button
              onClick={() => setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1))}
              className="p-1 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
              title="Previous Banner"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] text-[#DDD7CE] font-mono font-medium px-1">
              {currentIndex + 1} / {banners.length}
            </span>
            <button
              onClick={() => setCurrentIndex((prev) => (prev + 1) % banners.length)}
              className="p-1 rounded-full hover:bg-white/10 text-white transition-colors cursor-pointer"
              title="Next Banner"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
