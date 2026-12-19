import { useEffect } from 'react';
import PageTransition from '../components/layout/PageTransition';
import TopCategories from '../components/home/TopCategories';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function CategoriesPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const categoryParam = searchParams.get('category');

  useEffect(() => {
    if (categoryParam) {
      navigate(`/projects?category=${encodeURIComponent(categoryParam)}`, { replace: true });
    }
  }, [categoryParam, navigate]);

  if (categoryParam) {
    return null;
  }
  return (
    <PageTransition>
      <div className="min-h-screen py-10 md:py-14">
        {/* Page Header Banner */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-3xl mx-auto mb-2"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              Browse All Domains
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#1A1D1A] tracking-tight mb-4">
              Project{' '}
              <span className="italic font-serif text-[#C87941]">
                Categories
              </span>
            </h1>
            <p className="text-[#525852] text-sm sm:text-base leading-relaxed">
              Explore academic final-year projects across all major computer science, artificial intelligence, and engineering domains.
            </p>
          </motion.div>
        </div>

        {/* Reuse the real TopCategories section */}
        <TopCategories />

        {/* AI Finder Banner */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="bg-[#17221F] border border-[#2B3B36] rounded-2xl p-8 sm:p-10 text-[#F7F4EF] relative overflow-hidden shadow-xl"
          >
            <div className="relative z-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C87941]/20 border border-[#C87941]/40 text-[#E5A072] text-xs font-medium mb-4">
                <Sparkles className="w-3.5 h-3.5 text-[#C87941]" />
                <span>Need Personalized Guidance?</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#F7F4EF] mb-3">
                Let AI Match the Perfect Blueprint for You
              </h2>
              <p className="text-[#A2AAA4] text-sm sm:text-base mb-6 leading-relaxed">
                Provide your branch, semester, and technical interests. Our AI matching engine will recommend peer-reviewed projects ready for submission.
              </p>
              <Link
                to="/ai-project-finder"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#C87941] hover:bg-[#B56A35] text-white rounded-lg font-medium text-sm transition-all hover:shadow cursor-pointer"
              >
                <span>Launch AI Project Finder</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
}
