import React from 'react';
import { Briefcase, Code2, Sparkles, GraduationCap, CheckCircle2, ArrowRight, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../components/layout/PageTransition';

export default function CareersPage() {
  const openings = [
    {
      title: 'Full-Stack Curriculum Engineer',
      domain: 'MERN & Next.js Architecture',
      type: 'Full-Time / Remote',
      location: 'India',
      description: 'Design and build clean, production-grade project repositories for student engineering capstones.'
    },
    {
      title: 'AI & Machine Learning Mentor',
      domain: 'Python, PyTorch & LLMs',
      type: 'Part-Time / Remote',
      location: 'India',
      description: 'Curate computer vision, NLP, and predictive modeling projects with verified academic defense documentation.'
    },
    {
      title: 'Student Success Specialist',
      domain: 'Technical Support & Viva Prep',
      type: 'Full-Time',
      location: 'Jalgaon / Remote',
      description: 'Assist final-year engineering students with local environment configurations, dependency installations, and viva questions.'
    }
  ];

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <Briefcase className="w-3.5 h-3.5 text-[#C87941]" />
              <span>Join CodeCraft</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-4 text-[#1A1D1A]">
              Build the Future of <span className="italic font-serif text-[#C87941]">Academic Tech</span>
            </h1>
            <p className="text-[#525852] text-sm sm:text-base leading-relaxed">
              We empower over 10,000+ university students across India to bridge the gap between academic theory and production software engineering.
            </p>
          </div>

          {/* Open Roles */}
          <div className="space-y-4 mb-14">
            <h2 className="font-serif text-2xl font-medium text-[#1A1D1A] mb-4">
              Open Positions
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {openings.map((role, idx) => (
                <div
                  key={idx}
                  className="bg-[#FFFCF8] border border-[#DDD7CE] hover:border-[#243B36]/40 rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-serif text-lg font-medium text-[#1A1D1A]">
                        {role.title}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAE4D9] text-[#243B36]">
                        {role.type}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#C87941]">{role.domain} • {role.location}</p>
                    <p className="text-xs text-[#6B6F68] pt-1">{role.description}</p>
                  </div>
                  <a
                    href={`mailto:careers@codecraftprojects.com?subject=Application for ${encodeURIComponent(role.title)}`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] rounded-lg text-xs font-medium transition-colors shrink-0 shadow-sm"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* General Inquiries */}
          <div className="bg-[#17221F] border border-[#2B3B36] rounded-2xl p-8 sm:p-10 text-[#F7F4EF] text-center shadow-xl">
            <h3 className="font-serif text-2xl font-medium text-[#F7F4EF] mb-2">
              Don't See Your Role?
            </h3>
            <p className="text-xs sm:text-sm text-[#A2AAA4] max-w-xl mx-auto mb-6">
              We are constantly seeking passionate senior engineers, curriculum architects, and technical content authors. Send your resume and portfolio directly to our engineering leadership.
            </p>
            <a
              href="mailto:careers@codecraftprojects.com"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C87941] hover:bg-[#B56A35] text-white rounded-lg font-medium text-xs sm:text-sm transition-all shadow"
            >
              <Mail className="w-4 h-4" />
              <span>Email careers@codecraftprojects.com</span>
            </a>
          </div>

        </div>
      </div>
    </PageTransition>
  );
}
