import React from 'react';
import { Ban, Clock, AlertTriangle, ShieldCheck, FileText, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '../../components/layout/PageTransition';

export default function CancellationPolicyPage() {
  const lastUpdated = "August 28, 2026";

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Banner */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <Ban className="w-3.5 h-3.5 text-[#C87941]" />
              <span>Order & Service Cancellations</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-3 text-[#1A1D1A]">
              Cancellation <span className="italic font-serif text-[#C87941]">Policy</span>
            </h1>
            <p className="text-xs text-[#6B6F68] font-medium">
              Effective Date: {lastUpdated} • Version 2.1
            </p>
          </div>

          {/* Core Principle Callout */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-8 shadow-[0_2px_12px_rgba(0,0,0,0.02)] mb-10">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-[#F4EFE6] border border-[#DDD7CE] text-[#243B36] flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-[#243B36]" />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-base font-medium text-[#1A1D1A]">
                  Digital Fulfillment & Cancellation Timelines
                </h3>
                <p className="text-xs text-[#525852] leading-relaxed">
                  Because CodeCraft delivers instant access to compiled repositories and documentation immediately upon payment confirmation, cancellation terms vary depending on whether source code assets have been fetched or downloaded.
                </p>
              </div>
            </div>
          </div>

          {/* Policy Content Sections */}
          <div className="space-y-8 bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-6 sm:p-10 shadow-[0_2px_12px_rgba(0,0,0,0.02)] leading-relaxed text-sm text-[#525852]">
            
            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">01.</span> Digital Order Cancellation
              </h2>
              <p>
                <strong className="text-[#1A1D1A]">Prior to Package Download:</strong> If an order was completed but the student has not yet accessed, viewed, or downloaded the digital project zip or documentation files, cancellation with full refund can be requested within 24 hours of payment.
              </p>
              <p>
                <strong className="text-[#1A1D1A]">Post Package Download:</strong> Once project archive files have been downloaded to your local device, standard order cancellation is no longer applicable. In such cases, please refer to our <Link to="/refund-policy" className="text-[#243B36] font-medium underline">Refund Policy</Link> for technical defect claims.
              </p>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">02.</span> Custom Project & Mentorship Cancellations
              </h2>
              <p>
                For tailored academic project developments or 1-on-1 viva coaching bookings:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#6B6F68]">
                <li><strong className="text-[#1A1D1A]">More than 24 hours before consultation:</strong> 100% cancellation refund.</li>
                <li><strong className="text-[#1A1D1A]">Less than 24 hours before consultation:</strong> Free rescheduling is provided; monetary cancellations incur a nominal 15% booking reservation fee.</li>
                <li><strong className="text-[#1A1D1A]">After consultation has commenced:</strong> Non-cancellable once mentoring time has been delivered.</li>
              </ul>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">03.</span> Student Account Deactivation
              </h2>
              <p>
                Students may terminate their platform registration at any time through the Account Settings portal. Deactivating an account revokes active JWT session tokens and removes stored academic profile attributes. Active project license records are archived securely in accordance with academic verification mandates.
              </p>
            </section>

            <div className="h-px bg-[#EAE4D9]" />

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-medium text-[#1A1D1A] flex items-center gap-2">
                <span className="text-[#C87941] font-mono text-base">04.</span> Cancellation Request Procedure
              </h2>
              <p>
                To cancel a pending order or custom mentoring session, submit a cancellation request through your <Link to="/student/orders" className="text-[#243B36] font-medium underline">Orders Management Panel</Link> or email our support desk immediately:
              </p>
              <div className="p-4 bg-[#F7F4EF] border border-[#DDD7CE] rounded-lg text-xs space-y-1 text-[#243B36]">
                <p><strong>Email:</strong> cancellations@codecraftprojects.com</p>
                <p><strong>Urgent Support Hotline:</strong> +91 98765 43210 (Mon–Sat 9AM–10PM IST)</p>
                <p><strong>Required Information:</strong> Order ID, Registered Phone Number, and Reason for Cancellation</p>
              </div>
            </section>

          </div>

          {/* Related Legal Links */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-[#6B6F68] pt-4">
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/refund-policy" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Refund Policy &rarr;
              </Link>
              <Link to="/terms" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Terms of Service &rarr;
              </Link>
              <Link to="/privacy" className="text-[#243B36] hover:text-[#C87941] hover:underline">
                Privacy Policy &rarr;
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
