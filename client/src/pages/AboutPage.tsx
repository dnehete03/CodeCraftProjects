import { 
  Building2, 
  CheckCircle2, 
  Code2, 
  GraduationCap, 
  ShieldCheck,
  HeartHandshake,
  ArrowRight
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  const stats = [
    { label: 'Engineering Architecture', value: 'Production' },
    { label: 'Source Code & DB', value: '100% Full' },
    { label: 'Academic Compliance', value: 'Verified' },
    { label: 'Technical Guidance', value: 'Dedicated' }
  ];

  const values = [
    {
      icon: Code2,
      title: 'Clean Code Architecture',
      description: 'Production-ready MERN, Python, FastAPI, and AI codebases structured with software design patterns and comprehensive docstrings.'
    },
    {
      icon: GraduationCap,
      title: 'Academic Excellence',
      description: 'Designed to conform strictly to IEEE standards, university rubrics, and viva evaluation parameters.'
    },
    {
      icon: ShieldCheck,
      title: 'Authenticity Guarantee',
      description: 'Every project repository passes strict quality audits and includes original, formatted documentation.'
    },
    {
      icon: HeartHandshake,
      title: 'Dedicated Viva Defense Kit',
      description: 'Step-by-step setup guides, seminar slides, and viva Q&A preparation kits for confident presentation.'
    }
  ];

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <Building2 className="w-3.5 h-3.5 text-[#C87941]" />
              <span>About CodeCraft Projects</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#1A1D1A] mb-4">
              Empowering Students to Build{' '}
              <span className="italic font-serif text-[#C87941]">
                Real-World Software
              </span>
            </h1>
            <p className="text-[#525852] text-sm sm:text-base leading-relaxed">
              CodeCraft Projects is a curated academic project marketplace dedicated to bridging the gap between classroom theory and production-grade software engineering.
            </p>
          </div>

          {/* Stats Banner */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
            {stats.map((s) => (
              <div key={s.label} className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl p-6 text-center shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                <span className="font-serif text-2xl sm:text-3xl font-medium text-[#243B36] block mb-1">
                  {s.value}
                </span>
                <span className="text-[11px] font-medium text-[#6B6F68] uppercase tracking-wider">
                  {s.label}
                </span>
              </div>
            ))}
          </div>

          {/* Mission Section */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-8 sm:p-12 shadow-[0_2px_12px_rgba(0,0,0,0.02)] mb-14 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="text-xs font-semibold text-[#8F5529] uppercase tracking-wider block mb-2">Our Mission</span>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1A] mb-4 leading-tight">
                Transforming Academic Submissions into Career Accelerators
              </h2>
              <p className="text-xs sm:text-sm text-[#525852] leading-relaxed mb-4">
                We believe that a final year project should not be an afterthought or a stressful deadline scramble. It should be a centerpiece on a student's resume that demonstrates verifiable engineering competence to hiring managers.
              </p>
              <p className="text-xs sm:text-sm text-[#525852] leading-relaxed">
                Our platform provides fully tested source code, production database scripts, IEEE format documentation, and viva defense coaching so students can present with unshakeable confidence.
              </p>
            </div>
            <div className="bg-[#F7F4EF] p-7 rounded-xl border border-[#EAE4D9]">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#3B7A57] flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-semibold text-[#1A1D1A]">Automated & Verified Builds</h4>
                    <p className="text-xs text-[#6B6F68] mt-0.5">Every project undergoes strict automated compilation and local setup tests before listing.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#3B7A57] flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-semibold text-[#1A1D1A]">IEEE Standard Documentation</h4>
                    <p className="text-xs text-[#6B6F68] mt-0.5">Complete 50+ page SRS documents, ER diagrams, data flowcharts, and test verification cases.</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#3B7A57] flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-semibold text-[#1A1D1A]">Live Engineering Assistance</h4>
                    <p className="text-xs text-[#6B6F68] mt-0.5">Experienced engineers available to assist with dependency resolution and environment setup.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Core Values */}
          <div className="mb-14">
            <h2 className="font-serif text-2xl font-medium text-center text-[#1A1D1A] mb-8">
              Pillars of the CodeCraft Platform
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {values.map((v) => (
                <div key={v.title} className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                  <div className="w-9 h-9 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#243B36] flex items-center justify-center mb-3.5">
                    <v.icon className="w-4 h-4 text-[#243B36]" />
                  </div>
                  <h3 className="font-serif text-base font-medium text-[#1A1D1A] mb-1.5">{v.title}</h3>
                  <p className="text-xs text-[#5D635D] leading-relaxed">
                    {v.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Call To Action */}
          <div className="text-center bg-[#17221F] border border-[#2B3B36] text-[#F7F4EF] rounded-2xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
            <h2 className="font-serif text-2xl sm:text-3xl font-medium mb-3">
              Ready to complete your final year project?
            </h2>
            <p className="text-[#A2AAA4] text-xs sm:text-sm max-w-xl mx-auto mb-6 leading-relaxed">
              Explore our catalogue of verified academic blueprints or consult with our engineering mentors.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <Link to="/projects" className="px-6 py-2.5 bg-[#C87941] hover:bg-[#B56A35] text-white font-medium rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer">
                <span>Browse All Projects</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/contact" className="px-6 py-2.5 bg-[#1F2F2A] hover:bg-[#253933] text-[#F7F4EF] font-medium rounded-lg text-xs border border-[#304540] transition-colors cursor-pointer">
                Contact Academic Mentors
              </Link>
            </div>
          </div>

        </div>
      </div>
    </PageTransition>
  );
}
