import { useState, useEffect, useCallback } from 'react';
import PageTransition from '../components/layout/PageTransition';
import HeroSection from '../components/home/HeroSection';
import HomepageBanner from '../components/home/HomepageBanner';
import FeaturedProjects from '../components/home/FeaturedProjects';
import WhyChooseCodeCraft from '../components/home/WhyChooseCodeCraft';
import HowItWorks from '../components/home/HowItWorks';

import { TrendingProjects } from '../components/recommendations/TrendingProjects';
import { RecommendedProjects } from '../components/recommendations/RecommendedProjects';
import { PopularProjects } from '../components/recommendations/PopularProjects';
import { ProjectsAPI, type Project } from '../api/projects.api';
import ProjectCard from '../components/common/ProjectCard';
import { FolderGit2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [totalProjectsCount, setTotalProjectsCount] = useState<number | null>(null);
  const [allProjects, setAllProjects] = useState<Project[]>([]);
  const [loadingTotal, setLoadingTotal] = useState(true);

  // Track shown IDs to deduplicate cards across sections
  const [recIds, setRecIds] = useState<string[]>([]);
  const [trendIds, setTrendIds] = useState<string[]>([]);
  const [featIds, setFeatIds] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;
    ProjectsAPI.getProjects({ limit: 12 })
      .then((res) => {
        if (isMounted) {
          setTotalProjectsCount(res.total);
          setAllProjects(res.projects);
        }
      })
      .catch(() => {
        if (isMounted) {
          setTotalProjectsCount(0);
          setAllProjects([]);
        }
      })
      .finally(() => {
        if (isMounted) setLoadingTotal(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleRecLoaded = useCallback((ids: string[]) => {
    setRecIds(ids);
  }, []);

  const handleTrendLoaded = useCallback((ids: string[]) => {
    setTrendIds(ids);
  }, []);

  const handleFeatLoaded = useCallback((ids: string[]) => {
    setFeatIds(ids);
  }, []);

  // Compute accumulated exclude lists
  const excludeForTrending = recIds;
  const excludeForFeatured = [...recIds, ...trendIds];
  const excludeForPopular = [...recIds, ...trendIds, ...featIds];

  const isSmallCatalog = totalProjectsCount !== null && totalProjectsCount <= 6;

  return (
    <PageTransition>
      {/* 1. Hero Landing Section */}
      <HeroSection />

      {/* 2. Admin-Managed Homepage Banner */}
      <HomepageBanner />

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {loadingTotal ? (
          <div className="py-10">
            <div className="h-7 w-48 bg-[#EAE4D9] rounded-lg animate-pulse mb-6" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-72 bg-[#EAE4D9]/70 rounded-xl animate-pulse" />
              ))}
            </div>
          </div>
        ) : isSmallCatalog ? (
          /* Single Clean Available Projects section if catalog is small */
          <section className="py-8 md:py-10 border-b border-[#E0D9CE]">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#EAE4D9] border border-[#DDD7CE] rounded-full text-xs font-medium text-[#243B36] mb-3">
                  <FolderGit2 className="w-3.5 h-3.5 text-[#C87941]" />
                  <span>MARKETPLACE</span>
                </div>
                <h2 className="font-serif text-2xl md:text-3xl font-medium text-[#1A1D1A] tracking-tight">
                  Available Projects
                </h2>
                <p className="text-[#6B6F68] text-sm mt-1.5">
                  Verified academic blueprints available for instant download
                </p>
              </div>

              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C87941] hover:text-[#B56A35] transition-colors shrink-0 group"
              >
                <span>Browse All</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            {allProjects.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {allProjects.map((project) => (
                  <ProjectCard key={project._id} project={project} />
                ))}
              </div>
            ) : (
              <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-12 text-center max-w-lg mx-auto my-8 space-y-4">
                <FolderGit2 className="w-10 h-10 text-[#6B6F68] mx-auto" />
                <h3 className="font-serif text-xl font-medium text-[#1A1D1A]">No published projects available yet</h3>
                <p className="text-sm text-[#525852]">
                  New verified academic project blueprints are being published regularly. Please check back soon or browse categories.
                </p>
                <Link
                  to="/projects"
                  className="inline-flex items-center justify-center px-6 py-2.5 bg-[#243B36] text-[#F7F4EF] rounded-lg font-medium text-xs hover:bg-[#1A2E2A] transition-colors"
                >
                  Explore Categories
                </Link>
              </div>
            )}
          </section>
        ) : (
          /* Multi-section showcase with deduplication for larger catalogs */
          <>
            <RecommendedProjects onProjectsLoaded={handleRecLoaded} />
            <TrendingProjects excludeIds={excludeForTrending} onProjectsLoaded={handleTrendLoaded} />
            <FeaturedProjects excludeIds={excludeForFeatured} onProjectsLoaded={handleFeatLoaded} />
            <PopularProjects excludeIds={excludeForPopular} />
          </>
        )}

        {/* 7. Why Choose CodeCraft */}
        <WhyChooseCodeCraft />

        {/* 8. How It Works */}
        <HowItWorks />
      </div>
    </PageTransition>
  );
}
