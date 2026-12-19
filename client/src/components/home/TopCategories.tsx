import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { ProjectsAPI } from "../../api/projects.api";
import type { Category } from "../../api/projects.api";
import { getIconComponent } from "../../utils/icons";

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export default function TopCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ProjectsAPI.getCategories()
      .then((data) => {
        setCategories(data);
      })
      .catch((err) => {
        console.error('Failed to load categories', err);
        setError('Failed to load categories');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <section className="py-12 md:py-16" aria-label="Top Categories">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-3"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium mb-3">
              ✦ ACADEMIC DISCIPLINES
            </div>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#1A1D1A] tracking-tight">
              Explore by Domain
            </h2>
            <p className="text-[#6B6F68] text-sm mt-1 max-w-lg">
              Browse curriculum-aligned software categories with verified production codebases.
            </p>
          </div>
          <Link
            to="/categories"
            className="group flex items-center gap-1.5 text-sm font-medium text-[#C87941] hover:text-[#B56A35] transition-colors shrink-0"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-7 h-7 animate-spin text-[#243B36]" />
          </div>
        ) : error ? (
          <div className="text-center py-12 text-[#B04040] text-sm">{error}</div>
        ) : (
          /* Categories Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {categories.map((category, i) => {
              const IconComponent = getIconComponent(category.iconName);
              return (
                <motion.div
                  key={category._id}
                  custom={i}
                  variants={cardVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: '-20px' }}
                >
                  <Link
                    to={`/projects?category=${category.slug}`}
                    className="group block bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/50 rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden"
                  >
                    <div className="relative z-10">
                      {/* Icon Container */}
                      <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] flex items-center justify-center mb-3.5 border border-[#DDD7CE] text-[#243B36] group-hover:scale-105 transition-transform">
                        <IconComponent className="w-5 h-5 text-[#243B36]" />
                      </div>

                      {/* Name */}
                      <h3 className="font-serif font-medium text-[#1A1D1A] mb-1 text-sm md:text-base group-hover:text-[#243B36] transition-colors line-clamp-1">
                        {category.name}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-[#6B6F68] line-clamp-2 mb-3 leading-relaxed">
                        {category.description}
                      </p>

                      {/* Project Count */}
                      <div className="flex items-center justify-between pt-2 border-t border-[#EAE4D9]">
                        <span className="text-xs font-medium text-[#C87941]">
                          {category.projectCount || 0} {category.projectCount === 1 ? 'Project' : 'Projects'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#8A918A] group-hover:text-[#C87941] group-hover:translate-x-0.5 transition-all" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
