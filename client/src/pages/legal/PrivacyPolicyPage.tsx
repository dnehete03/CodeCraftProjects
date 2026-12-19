import React from 'react';
import { ShieldCheck, Lock, Eye, FileText, Database, UserCheck, Mail, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../../components/layout/PageTransition';

export default function PrivacyPolicyPage() {
  const lastUpdated = "August 28, 2026";

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Banner */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C87941]" />
              <span>CodeCraft Legal & Compliance</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-3 text-[#1A1D1A]">
              Privacy <span className="italic font-serif text-[#C87941]">Policy</span>
            </h1>
            <p className="text-xs text-[#6B6F68] font-medium">
              Effective Date: {lastUpdated} • Version 2.4
            </p>
          </div>

          {/* Quick Summary Callout */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.02)] mb-10">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#243B36] flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-[#243B36]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-base font-medium text-[#1A1D1A]">
                  Our Commitment to Student Privacy
                </h3>
                <p className="text-xs text-[#525852] leading-relaxed">
                  CodeCraft Projects collects only essential technical and academic data required to license source code, verify student purchases, and support academic thesis reviews. We never sell, rent, or trade your personal information to third-party advertisers.
                </p>
              </div>
            </div>
          </div>

          {/* Policy Content Sections */}
          <div className="space-y-8 bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-10 shadow-[0_2px_12px_rgba(0,0,0,0.02)] leading-relaxed text-sm text-[#525852]">
            
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">01.</span> Information We Collect
              </h2>
              <p>
                When you create an account, purchase project blueprints, or interact with our mentors, we collect:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#6B6F68]">
                <li><strong className="text-[#1A1D1A]">Account Details:</strong> Full name, verified email address, contact phone number, and hashed authentication credentials.</li>
                <li><strong className="text-[#1A1D1A]">Academic Information:</strong> University or college name, academic degree (e.g., B.Tech, BCA, MCA), branch, and semester for tailored project recommendations.</li>
                <li><strong className="text-[#1A1D1A]">Transaction Metadata:</strong> Order timestamps, purchased project IDs, invoice receipts, and gateway transaction references (Razorpay/Stripe).</li>
                <li><strong className="text-[#1A1D1A]">Usage Logs:</strong> Code download frequency, IP address, and browser agent logs to prevent unauthorized mass redistribution.</li>
              </ul>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">02.</span> Payment Information Security
              </h2>
              <p>
                All financial transactions on CodeCraft are processed through PCI-DSS Level 1 compliant payment gateways (Razorpay, Stripe, and UPI integrations). CodeCraft does not store, transmit, or process credit/debit card numbers, CVVs, or banking passwords on our local databases.
              </p>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">03.</span> How We Use Your Information
              </h2>
              <p>We process collected data strictly for the following purposes:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#6B6F68]">
                <li>Provisioning instant repository download links and generating unique software license certificates.</li>
                <li>Providing customized viva defense kits, seminar slides, and environment configuration guides.</li>
                <li>Authenticating student access across the CodeCraft Student Portal and AI Project Finder.</li>
                <li>Communicating critical order status updates, security notifications, and platform maintenance advisories.</li>
              </ul>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">04.</span> Cookies & Local Storage
              </h2>
              <p>
                We use secure, HTTP-only session tokens and localized storage to maintain active authentication, remember your shopping cart items, and personalize domain preferences. You may clear your browser cookies at any time; however, logging in is required to access purchased packages.
              </p>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">05.</span> Data Retention & Student Rights
              </h2>
              <p>
                Purchased project licenses, invoices, and download histories are retained indefinitely in your Student Portal to guarantee long-term availability for your academic semesters. You may request account deletion or data export at any time by contacting our compliance desk.
              </p>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">06.</span> Contact Our Compliance Desk
              </h2>
              <p className="text-xs">
                For privacy inquiries, data deletion requests, or compliance reviews, contact our Data Protection Officer:
              </p>
              <div className="p-4 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs space-y-1 text-[#243B36]">
                <p><strong>Email:</strong> privacy@codecraftprojects.com</p>
                <p><strong>Support Desk:</strong> support@codecraftprojects.com</p>
                <p><strong>Address:</strong> CodeCraft Projects Technologies, Jalgaon, Maharashtra, India</p>
              </div>
            </section>

          </div>

          {/* Related Legal Links */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-[#6B6F68] pt-4">
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/terms" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Terms of Service &rarr;
              </Link>
              <Link to="/refund-policy" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Refund Policy &rarr;
              </Link>
              <Link to="/cancellation-policy" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Cancellation Policy &rarr;
              </Link>
            </div>
            <Link to="/contact" className="text-[#C87941] hover:underline">
              Contact Support
            </Link>
          </div>

        </div>
      </div>
    </PageTransition>
  );
}
