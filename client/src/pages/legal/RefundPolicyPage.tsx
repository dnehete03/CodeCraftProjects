import React from 'react';
import { RotateCcw, CheckCircle2, Clock, HelpCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../../components/layout/PageTransition';

export default function RefundPolicyPage() {
  const lastUpdated = "August 28, 2026";

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Banner */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <RotateCcw className="w-3.5 h-3.5 text-[#C87941]" />
              <span>Student Satisfaction Guarantee</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-3 text-[#1A1D1A]">
              Refund <span className="italic font-serif text-[#C87941]">Policy</span>
            </h1>
            <p className="text-xs text-[#6B6F68] font-medium">
              Effective Date: {lastUpdated} • Version 2.2
            </p>
          </div>

          {/* Guarantee Callout */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.02)] mb-10">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-base font-medium text-[#1A1D1A]">
                  7-Day Technical Verification Guarantee
                </h3>
                <p className="text-xs text-[#525852] leading-relaxed">
                  We stand firmly behind the quality of our academic source code. If an engineering defect or fatal compilation failure prevents your project from executing as documented and our engineering team cannot resolve it within 48 hours, you are entitled to a full refund.
                </p>
              </div>
            </div>
          </div>

          {/* Policy Content Sections */}
          <div className="space-y-8 bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-10 shadow-[0_2px_12px_rgba(0,0,0,0.02)] leading-relaxed text-sm text-[#525852]">
            
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">01.</span> Eligibility Window
              </h2>
              <p>
                Refund claims must be initiated within <strong className="text-[#1A1D1A]">7 calendar days</strong> from the timestamp of payment completion. Due to the digital nature of software intellectual property, requests made after 7 days cannot be accepted.
              </p>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">02.</span> Qualifying Criteria for Refunds
              </h2>
              <p>Refunds are promptly approved under the following conditions:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#6B6F68]">
                <li><strong className="text-[#1A1D1A]">Incomplete Repository:</strong> Crucial documented features or database schemas advertised in the project specifications are missing from the zip archive.</li>
                <li><strong className="text-[#1A1D1A]">Fatal Unresolvable Bugs:</strong> The codebase exhibits unresolvable runtime exceptions on supported environments (Node LTS, Python 3.10+, Java 17) and CodeCraft support engineers cannot rectify the fault.</li>
                <li><strong className="text-[#1A1D1A]">Duplicate Billing:</strong> An accidental dual charge or gateway processing error resulted in duplicate debits for the same project package.</li>
              </ul>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">03.</span> Ineligible Scenarios
              </h2>
              <p>Refunds are not granted in instances where:</p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#6B6F68]">
                <li>A student changes their mind or selects the incorrect project domain after downloading the complete source code archive.</li>
                <li>Third-party external service keys (e.g., OpenAI API, Razorpay live credentials, Google Maps SDK) are required but the student does not possess valid provider accounts.</li>
                <li>University examiners reject the project topic due to institutional curriculum policy changes unrelated to code functionality.</li>
                <li>Modifications made by the student to the original architecture break the application workflow.</li>
              </ul>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">04.</span> How to Submit a Refund Claim
              </h2>
              <p>
                To initiate a review, students can navigate to their <Link to="/student/refunds" className="text-[#243B36] font-medium underline">Student Refunds Portal</Link> or send an email to <a href="mailto:refunds@codecraftprojects.com" className="text-[#C87941] hover:underline">refunds@codecraftprojects.com</a> with:
              </p>
              <div className="p-4 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs space-y-1 text-[#243B36]">
                <p>1. Order ID (found in your Invoice or Dashboard)</p>
                <p>2. Registered Student Email</p>
                <p>3. Detailed description of the technical issue encountered along with terminal error screenshots</p>
              </div>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">05.</span> Payout Timelines & Access Revocation
              </h2>
              <p>
                Once approved by an administrator, refunds are automatically triggered back to the original payment source (UPI, Debit Card, Credit Card, Netbanking) via our gateway partners (Razorpay / Stripe) within <strong className="text-[#1A1D1A]">3 to 5 banking days</strong>. Upon refund settlement, download privileges and license keys associated with the order are permanently revoked.
              </p>
            </section>

          </div>

          {/* Related Legal Links */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-[#6B6F68] pt-4">
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/cancellation-policy" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Cancellation Policy &rarr;
              </Link>
              <Link to="/terms" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Terms of Service &rarr;
              </Link>
              <Link to="/privacy" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Privacy Policy &rarr;
              </Link>
            </div>
            <Link to="/contact" className="text-[#C87941] hover:underline">
              Need Setup Help Instead?
            </Link>
          </div>

        </div>
      </div>
    </PageTransition>
  );
}
