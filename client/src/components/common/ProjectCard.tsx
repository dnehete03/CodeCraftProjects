import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import type { Project } from '../../api/projects.api';

interface ProjectCardProps {
  project: Project & {
    salesCount?: number;
    downloadsCount?: number;
    reason?: string;
  };
}

export const ProjectCard: React.FC<ProjectCardProps> = React.memo(({ project }) => {
  const categoryName = project.category?.name || 'Software';
  const priceDisplay = project.discountPrice ?? project.price;
  const ratingValue = project.rating || 0;
  const salesCount = project.purchaseCount ?? project.salesCount ?? 0;

  const techStackString = project.technologies?.length
    ? project.technologies.slice(0, 3).join(' • ')
    : 'Fullstack App';

  return (
    <div className="group bg-[#FFFCF8] border border-[#E0D9CE] hover:border-[#243B36]/50 rounded-xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between w-full h-full">
      {/* Thumbnail Container */}
      <div className="relative aspect-[16/9] w-full bg-[#EFE9DF] overflow-hidden border-b border-[#EBE4D8]">
        <Link to={`/projects/${project.slug}`} className="block w-full h-full">
          {project.thumbnail ? (
            <img
              src={project.thumbnail}
              alt={project.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-[#E8E2D6] flex items-center justify-center">
              <span className="font-serif text-[#243B36]/60 text-4xl font-normal">{project.title?.charAt(0) || 'P'}</span>
            </div>
          )}
        </Link>

        {/* Category Pill */}
        <div className="absolute top-2.5 left-2.5 bg-[#FFFCF8]/95 backdrop-blur-sm border border-[#DDD7CE] px-2.5 py-0.5 rounded-md text-[11px] font-medium text-[#243B36]">
          {categoryName}
        </div>

        {/* Difficulty Pill */}
        {project.difficulty && (
          <div className="absolute top-2.5 right-2.5 bg-[#243B36]/90 backdrop-blur-sm px-2 py-0.5 rounded-md text-[10px] font-semibold text-[#F7F4EF] uppercase tracking-wider">
            {project.difficulty}
          </div>
        )}

        {/* AI Reason Badge if present */}
        {project.reason && (
          <div className="absolute bottom-2 left-2 right-2 bg-[#243B36]/90 backdrop-blur-sm border border-[#C87941]/40 px-2.5 py-1 rounded-md text-[11px] text-[#F7F4EF] font-medium truncate">
            ✨ {project.reason}
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Tech Stack Subtitle */}
          <div className="text-[11px] font-medium text-[#8F5529] tracking-tight uppercase truncate">
            {techStackString}
          </div>

          {/* Title */}
          <h3 className="font-serif text-base font-medium text-[#1A1D1A] group-hover:text-[#243B36] transition-colors line-clamp-1">
            <Link to={`/projects/${project.slug}`}>{project.title}</Link>
          </h3>

          {/* Description */}
          <p className="text-xs text-[#5D635D] line-clamp-2 leading-relaxed">
            {project.shortDescription || project.description}
          </p>
        </div>

        {/* Footer Metrics & Price */}
        <div className="pt-3 border-t border-[#EBE4D8] flex items-center justify-between">
          {/* Price */}
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-semibold text-[#243B36]">
              {priceDisplay === 0 ? 'Free' : `₹${Number(priceDisplay).toLocaleString('en-IN')}`}
            </span>
            {project.discountPrice && project.price > project.discountPrice && (
              <span className="text-xs text-[#8A918A] line-through">
                ₹{Number(project.price).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          {/* Rating & Sold */}
          <div className="flex items-center gap-2.5">
            {/* Rating */}
            {ratingValue > 0 ? (
              <div className="flex items-center gap-1 text-[#935418] text-xs font-semibold bg-[#F7F0E6] px-1.5 py-0.5 rounded border border-[#E8DAC5]">
                <Star className="w-3 h-3 fill-[#C87941] text-[#C87941]" />
                <span>{ratingValue.toFixed(1)}</span>
              </div>
            ) : (
              <span className="text-[11px] text-[#8A918A] italic">Verified</span>
            )}

            {/* Sales */}
            {salesCount > 0 && (
              <div className="text-[11px] text-[#6B6F68] font-medium">
                {salesCount} sold
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

ProjectCard.displayName = 'ProjectCard';

export default ProjectCard;
