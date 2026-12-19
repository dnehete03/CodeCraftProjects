import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Star, Quote } from 'lucide-react';
import { api } from '../../services/api';

interface Testimonial {
  _id: string;
  name: string;
  role?: string;
  companyOrCollege?: string;
  message: string;
  avatar?: string;
  rating: number;
}

export default function Testimonials() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/testimonials')
      .then((res) => {
        if (res.data?.success && Array.isArray(res.data.data)) {
          setTestimonials(res.data.data);
        }
      })
      .catch(() => setTestimonials([]))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && testimonials.length === 0) {
    return null;
  }

  return (
    <section className="py-16 md:py-24" aria-label="Student Testimonials" ref={ref}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left: Text Content */}
          <div className="lg:col-span-4 text-center lg:text-left">
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -40 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs font-semibold mb-4">
                ✦ Verified Reviews
              </div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                Student{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                  Experiences
                </span>
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-8">
                Read genuine reviews and success stories shared by verified students who used CodeCraft projects.
              </p>
            </motion.div>
          </div>

          {/* Right: Testimonials Cards */}
          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((testimonial, i) => (
                <motion.div
                  key={testimonial._id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                  transition={{ duration: 0.6, delay: i * 0.15 }}
                  className={`glass rounded-3xl p-6 md:p-8 relative hover:-translate-y-1 transition-transform duration-300 ${
                    i === 2 ? 'md:col-span-2 md:w-2/3 md:mx-auto' : ''
                  }`}
                >
                  <Quote className="absolute top-6 right-6 w-10 h-10 text-gray-200 dark:text-gray-800" />
                  
                  <div className="flex gap-1 mb-4 relative z-10">
                    {Array.from({ length: testimonial.rating || 5 }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  
                  <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-6 relative z-10 italic">
                    "{testimonial.message}"
                  </p>
                  
                  <div className="flex items-center gap-4 border-t border-gray-100 dark:border-gray-800 pt-4">
                    {testimonial.avatar ? (
                      <img src={testimonial.avatar} alt={testimonial.name} className="w-10 h-10 rounded-full object-cover shadow-md flex-shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shadow-md flex-shrink-0">
                        {testimonial.name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                        {testimonial.name}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                        {testimonial.companyOrCollege || testimonial.role || 'Verified Student'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
