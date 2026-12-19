import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

const FAQS = [
  {
    question: 'How do I purchase and download a project?',
    answer: 'Browse our catalogue, choose a project, and complete checkout securely via Razorpay. Immediately after payment, you get instant access to the complete source code, database dumps, and setup guides in your Student Dashboard.',
  },
  {
    question: 'Can I request bespoke or custom project development?',
    answer: 'Yes. Our senior development team builds custom projects tailored to your syllabus, tech stack preference, and university guidelines with milestone deliverables and reviews.',
  },
  {
    question: 'Is the complete source code included?',
    answer: 'Always. Every purchased project includes 100% full, unminified source code with detailed comments, clean architecture, and local environment execution scripts.',
  },
  {
    question: 'What documentation is provided?',
    answer: 'All projects include a local setup manual and schema documentation. For complete 60+ page IEEE synopsis, SRS reports, and UML diagrams, choose projects with the documentation tier or request the defense bundle.',
  },
  {
    question: 'Are seminar and viva presentation slides (PPT) included?',
    answer: 'Yes, projects with presentation bundles include professionally structured PowerPoint presentations with system flowcharts and architecture diagrams ready for your defense.',
  },
  {
    question: 'Is CodeCraft an automated AI code generator?',
    answer: 'No. CodeCraft is a curated marketplace of hand-crafted, peer-reviewed engineering projects built by professional software developers. AI is used solely for recommendations, report formatting, and viva question practice.',
  },
  {
    question: 'Can I speak with the engineering team before purchasing?',
    answer: 'Certainly. Feel free to contact our engineering support through our contact page or WhatsApp for technical feasibility questions before placing an order.',
  },
  {
    question: 'Which payment options are supported?',
    answer: 'We support all major payment modes through Razorpay with 256-bit SSL encryption, including UPI (GPay, PhonePe, Paytm), Credit & Debit Cards, Net Banking, and Wallets.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-16 md:py-24 border-t border-[#E0D9CE]" aria-label="Frequently Asked Questions">
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium mb-3">
            ✦ ANSWERS & CLARITY
          </div>
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#1A1D1A] tracking-tight mb-3">
            Frequently Asked{' '}
            <span className="italic font-serif text-[#C87941]">
              Questions
            </span>
          </h2>
          <p className="text-[#6B6F68] text-sm max-w-lg mx-auto leading-relaxed">
            Essential information regarding project licenses, deliverables, source code access, and customization.
          </p>
        </motion.div>

        {/* Accordion */}
        <div className="space-y-3">
          {FAQS.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04, duration: 0.35 }}
              className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.02)]"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left transition-colors hover:bg-[#F7F4EF] cursor-pointer"
              >
                <span className="font-serif text-base font-medium text-[#1A1D1A] pr-4">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#8A918A] shrink-0 transition-transform duration-200 ${
                    openIndex === i ? 'rotate-180 text-[#C87941]' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {openIndex === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-5 pb-5 pt-1 text-xs text-[#525852] leading-relaxed border-t border-[#EAE4D9]/60">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
