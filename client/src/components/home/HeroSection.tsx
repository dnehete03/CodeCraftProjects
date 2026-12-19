import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, CheckCircle2, FileText, Database, ShieldCheck, Terminal, Award, ExternalLink } from 'lucide-react';
import { ProjectsAPI, type Project } from '../../api/projects.api';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

interface StatsData {
  publishedProjects: number;
  registeredStudents: number;
  completedPurchases: number;
  averageRating: number;
}

export default function HeroSection() {
  const [stats, setStats] = useState<StatsData | null>(null);
  const [featuredProject, setFeaturedProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function loadHeroData() {
      try {
        const [statsData, featuredData] = await Promise.all([
          ProjectsAPI.getHomepageStats().catch(() => null),
          ProjectsAPI.getHeroFeatured().catch(() => null),
        ]);
        if (isMounted) {
          setStats(statsData);
          setFeaturedProject(featuredData);
        }
      } catch (err) {
        console.error('Failed to load hero section data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadHeroData();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="relative overflow-hidden pt-8 pb-16 md:pt-14 md:pb-24" aria-label="Hero">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          
          {/* ── Left Column: Editorial Headline & Actions (7 cols) ── */}
          <motion.div
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 text-left"
          >
            {/* Curated Eyebrow Badge */}
            <motion.div
              custom={0}
              variants={fadeUp}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] font-medium text-xs tracking-wide mb-6"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C87941]" />
              <span>Curated Academic Blueprints & Source Code</span>
            </motion.div>

            {/* Editorial Headline */}
            <motion.h1
              custom={1}
              variants={fadeUp}
              className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#1A1D1A] font-normal leading-[1.12] tracking-tight mb-6"
            >
              Engineered for excellence.{' '}
              <span className="italic font-serif text-[#C87941] block sm:inline">
                Verified for final submission.
              </span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              custom={2}
              variants={fadeUp}
              className="text-base sm:text-lg text-[#525852] leading-relaxed mb-8 max-w-xl font-normal"
            >
              Skip the boilerplate. Access verified MCA, BCA, and B.Tech academic projects complete with tested source code, IEEE-aligned documentation, database schemas, and setup guidance.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              custom={3}
              variants={fadeUp}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 mb-10"
            >
              <Link
                to="/projects"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] font-medium rounded-lg transition-all shadow-sm hover:shadow hover:-translate-y-0.5 active:scale-[0.99] text-sm cursor-pointer"
              >
                <span>Browse Project Catalog</span>
                <ArrowRight className="w-4 h-4 text-[#C87941]" />
              </Link>
              <Link
                to="/ai-project-finder"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-[#FFFCF8] hover:bg-[#F2EDE4] text-[#243B36] font-medium rounded-lg border border-[#DDD7CE] transition-all hover:-translate-y-0.5 active:scale-[0.99] text-sm cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#C87941]" />
                <span>AI Project Matcher</span>
              </Link>
            </motion.div>

            {/* Dynamic Truth-Based Trust Points from MongoDB */}
            <motion.div
              custom={4}
              variants={fadeUp}
              className="pt-6 border-t border-[#E5DEC3]/80 grid grid-cols-3 gap-4"
            >
              <div>
                <div className="font-serif text-2xl font-normal text-[#243B36]">
                  {loading ? '...' : (stats?.publishedProjects ?? 0)}
                </div>
                <div className="text-xs text-[#6B6F68] mt-0.5">Published Projects</div>
              </div>

              <div>
                <div className="font-serif text-2xl font-normal text-[#243B36]">
                  {loading ? '...' : (stats?.completedPurchases ?? stats?.registeredStudents ?? 0)}
                </div>
                <div className="text-xs text-[#6B6F68] mt-0.5">
                  {(stats?.completedPurchases ?? 0) > 0 ? 'Verified Deliveries' : 'Registered Students'}
                </div>
              </div>

              <div>
                <div className="font-serif text-2xl font-normal text-[#243B36]">
                  {loading ? '...' : (stats?.averageRating && stats.averageRating > 0 ? `${stats.averageRating} / 5` : 'Verified')}
                </div>
                <div className="text-xs text-[#6B6F68] mt-0.5">Average Rating</div>
              </div>
            </motion.div>
          </motion.div>

          {/* ── Right Column: Database-Driven Featured Project Card (5 cols) ── */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative"
          >
            {featuredProject ? (
              <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] relative overflow-hidden">
                {/* Card Header */}
                <div className="flex items-center justify-between pb-4 border-b border-[#EAE4D9]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#243B36] flex items-center justify-center text-[#F7F4EF]">
                      <Terminal className="w-4 h-4 text-[#C87941]" />
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-[#1A1D1A] uppercase tracking-wider">Project Specification</h3>
                      <p className="text-[11px] text-[#6B6F68]">
                        {typeof featuredProject.category === 'object' ? featuredProject.category?.name : 'Featured Blueprint'}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Published
                  </span>
                </div>

                {/* Project Showcase Details */}
                <div className="py-5 space-y-4">
                  <div className="bg-[#F7F4EF] rounded-xl p-4 border border-[#EAE4D9]">
                    <span className="text-[10px] font-semibold text-[#8F5529] tracking-wider uppercase">
                      Featured Architecture
                    </span>
                    <h4 className="font-serif text-lg font-medium text-[#1A1D1A] mt-1 line-clamp-2">
                      {featuredProject.title}
                    </h4>
                    
                    {featuredProject.technologies && featuredProject.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {featuredProject.technologies.slice(0, 5).map((tech) => (
                          <span key={tech} className="text-[10px] font-medium px-2 py-0.5 rounded bg-[#FFFCF8] text-[#243B36] border border-[#DDD7CE]">
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Included Deliverables */}
                  <div className="space-y-2 pt-1">
                    <span className="text-[11px] font-medium text-[#6B6F68] uppercase tracking-wider">
                      Deliverables in Download:
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs text-[#2C312C]">
                      <div className="flex items-center gap-2 bg-[#F7F4EF] px-2.5 py-2 rounded-lg border border-[#EAE4D9]">
                        <FileText className="w-3.5 h-3.5 text-[#C87941] shrink-0" />
                        <span className="truncate">Documentation & Synopsis</span>
                      </div>
                      <div className="flex items-center gap-2 bg-[#F7F4EF] px-2.5 py-2 rounded-lg border border-[#EAE4D9]">
                        <Database className="w-3.5 h-3.5 text-[#243B36] shrink-0" />
                        <span className="truncate">Database Schemas</span>
                      </div>
                      <div className="flex items-center gap-2 bg-[#F7F4EF] px-2.5 py-2 rounded-lg border border-[#EAE4D9]">
                        <Award className="w-3.5 h-3.5 text-[#C87941] shrink-0" />
                        <span className="truncate">Complete Source Code</span>
                      </div>
                      <div className="flex items-center gap-2 bg-[#F7F4EF] px-2.5 py-2 rounded-lg border border-[#EAE4D9]">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="truncate">Setup Guidance</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Bar with Link */}
                <div className="pt-4 border-t border-[#EAE4D9] flex items-center justify-between text-xs">
                  <span className="text-[#6B6F68]">
                    {featuredProject.price === 0 ? 'Free Download' : `₹${featuredProject.price.toLocaleString('en-IN')}`}
                  </span>
                  <Link
                    to={`/projects/${featuredProject.slug}`}
                    className="font-semibold text-[#243B36] hover:text-[#C87941] flex items-center gap-1 transition-colors"
                  >
                    <span>View Specifications</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 shadow-[0_8px_30px_rgba(0,0,0,0.06)] relative overflow-hidden">
                <div className="flex items-center gap-2.5 pb-4 border-b border-[#EAE4D9]">
                  <div className="w-8 h-8 rounded-lg bg-[#243B36] flex items-center justify-center text-[#F7F4EF]">
                    <Terminal className="w-4 h-4 text-[#C87941]" />
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-[#1A1D1A] uppercase tracking-wider">CodeCraft Repository</h3>
                    <p className="text-[11px] text-[#6B6F68]">Verified Projects Marketplace</p>
                  </div>
                </div>

                <div className="py-8 text-center space-y-3">
                  <p className="text-sm text-[#525852]">
                    Explore verified academic projects engineered for final-year submissions.
                  </p>
                  <Link
                    to="/projects"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#243B36] hover:text-[#C87941] transition-colors"
                  >
                    <span>Browse All Projects</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            )}

            {/* Subtle Verified Tag */}
            <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -left-4 bg-[#243B36] text-[#F7F4EF] px-4 py-2.5 rounded-xl shadow-lg border border-[#344E48]">
              <CheckCircle2 className="w-4 h-4 text-[#C87941]" />
              <span className="text-xs font-medium">Verified CodeCraft Blueprints</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
