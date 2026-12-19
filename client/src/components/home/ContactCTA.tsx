import { motion } from 'framer-motion';
import { MessageCircle, PhoneCall, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ContactCTA() {
  return (
    <section className="py-16 md:py-24 relative" aria-label="Contact CTA">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 p-8 md:p-12 lg:p-16 shadow-2xl border border-gray-800"
        >
          {/* Decorative Elements */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-500/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary-500/20 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/4" />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
            
            {/* Left Content */}
            <div className="lg:w-1/2 text-center lg:text-left">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                Need a Custom <br className="hidden lg:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-400 to-secondary-400">
                  Academic Project?
                </span>
              </h2>
              <p className="text-gray-300 text-lg leading-relaxed max-w-xl mx-auto lg:mx-0">
                Talk with our experts and get your academic project developed exactly according to your university requirements, tech stack preferences, and deadline.
              </p>
            </div>

            {/* Right Buttons */}
            <div className="lg:w-1/2 flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-end gap-4 w-full">
              <Link
                to="/contact"
                className="group flex items-center justify-center gap-2 px-8 py-4 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-2xl transition-all shadow-lg shadow-primary-500/25 active:scale-95 w-full sm:w-auto"
              >
                <PhoneCall className="w-5 h-5 group-hover:animate-bounce" />
                Request Custom Project
              </Link>
              
              <a
                href="#"
                className="group flex items-center justify-center gap-2 px-8 py-4 bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] font-semibold rounded-2xl border border-[#25D366]/30 transition-all active:scale-95 w-full sm:w-auto"
              >
                <MessageCircle className="w-5 h-5" />
                WhatsApp Us
              </a>

              <a
                href="#"
                className="group flex items-center justify-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-2xl border border-white/10 transition-all active:scale-95 w-full sm:w-auto"
              >
                <Calendar className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors" />
                Book Free Consultation
              </a>
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
}
