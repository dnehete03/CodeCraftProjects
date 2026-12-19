import React from 'react';
import { FileCheck, BookOpen, AlertCircle, Shield, Award, Scale } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../../components/layout/PageTransition';

export default function TermsOfServicePage() {
  const lastUpdated = "August 28, 2026";

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Banner */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <FileCheck className="w-3.5 h-3.5 text-[#C87941]" />
              <span>Academic License Agreement</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-3 text-[#1A1D1A]">
              Terms of <span className="italic font-serif text-[#C87941]">Service</span>
            </h1>
            <p className="text-xs text-[#6B6F68] font-medium">
              Effective Date: {lastUpdated} • Version 3.1
            </p>
          </div>

          {/* Key Principle Callout */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.02)] mb-10">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#243B36] flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5 text-[#243B36]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-base font-medium text-[#1A1D1A]">
                  Academic Integrity & Single-License Usage
                </h3>
                <p className="text-xs text-[#525852] leading-relaxed">
                  CodeCraft project packages provide production-grade blueprints designed to accelerate curriculum learning, capstone implementation, and university viva defense. Purchasing a project grants an educational license for personal academic study.
                </p>
              </div>
            </div>
          </div>

          {/* Terms Content Sections */}
          <div className="space-y-8 bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-10 shadow-[0_2px_12px_rgba(0,0,0,0.02)] leading-relaxed text-sm text-[#525852]">
            
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">01.</span> License Grant & Permitted Use
              </h2>
              <p>
                Upon verified checkout, CodeCraft grants the authenticated student a perpetual, non-exclusive, non-transferable license to inspect, customize, execute, and present the project source code for:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#6B6F68]">
                <li>Academic coursework, laboratory submissions, mini-projects, and final-year capstone theses.</li>
                <li>Individual technical skill development and portfolio demonstrations.</li>
                <li>Local deployment and hosting on private development environments.</li>
              </ul>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">02.</span> Prohibited Activities
              </h2>
              <p>You may not under any circumstances:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#6B6F68]">
                <li>Resell, redistribute, license, or sub-license the repository files or project packages to any third-party marketplace, file sharing platform, or public Git repository without written consent.</li>
                <li>Scrape, mass-download, or reverse-engineer CodeCraft proprietary assets or AI finder services.</li>
                <li>Share student account credentials with unauthorized third parties to bypass download quotas.</li>
              </ul>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">03.</span> Codebase Customization & Technical Scope
              </h2>
              <p>
                Students are strongly encouraged to customize database schemas, user interfaces, and business logic to satisfy their university evaluation rubrics. CodeCraft provides setup documentation for default configurations. Modifications introduced by students remain their personal responsibility.
              </p>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">04.</span> Academic Defense & Disclaimer of Grades
              </h2>
              <p>
                While every repository is verified by senior software engineers for clean architectural compliance, CodeCraft does not guarantee specific marks, grades, or faculty approvals. The student is solely responsible for presenting, defending, and mastering their project during examination.
              </p>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">05.</span> Download Quotas & Archive Access
              </h2>
              <p>
                To prevent automated scraping, each order is provisioned with a secure download quota (defaulting to 10 package retrievals). Quotas can be reset without additional charge by opening a ticket with your verified order receipt.
              </p>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">06.</span> Termination & Account Suspension
              </h2>
              <p>
                CodeCraft reserves the right to suspend or revoke licenses without notice if an account is found distributing source codes on public repositories or violating academic fair-use terms.
              </p>
            </section>

          </div>

          {/* Related Legal Links */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-[#6B6F68] pt-4">
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/privacy" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Privacy Policy &rarr;
              </Link>
              <Link to="/refund-policy" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Refund Policy &rarr;
              </Link>
              <Link to="/cancellation-policy" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Cancellation Policy &rarr;
              </Link>
            </div>
            <Link to="/contact" className="text-[#C87941] hover:underline">
              Contact Compliance Desk
            </Link>
          </div>

        </div>
      </div>
    </PageTransition>
  );
}
