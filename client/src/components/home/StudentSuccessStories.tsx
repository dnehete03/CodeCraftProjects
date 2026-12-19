import { motion } from 'framer-motion';
import { Star, CheckCircle2 } from 'lucide-react';

const SUCCESS_STORIES = [
  {
    id: 1,
    studentName: 'Rahul Verma',
    course: 'MCA Final Year',
    technology: 'MERN Stack',
    projectPurchased: 'E-Commerce Platform with AI Recommendations',
    completionStatus: 'Successfully Submitted & Defended',
    rating: 5,
    avatarColor: 'bg-blue-500',
  },
  {
    id: 2,
    studentName: 'Sneha Patil',
    course: 'BCA 3rd Year',
    technology: 'React & Node.js',
    projectPurchased: 'Online Learning LMS',
    completionStatus: 'Scored 95/100 in Final Viva',
    rating: 5,
    avatarColor: 'bg-emerald-500',
  },
  {
    id: 3,
    studentName: 'Amit Desai',
    course: 'BE Computer Science',
    technology: 'Python & AI',
    projectPurchased: 'AI Chatbot with Sentiment Analysis',
    completionStatus: 'Project Approved in First Review',
    rating: 5,
    avatarColor: 'bg-violet-500',
  },
  {
    id: 4,
    studentName: 'Priya Sharma',
    course: 'B.Tech IT',
    technology: 'Python Automation',
    projectPurchased: 'Smart Inventory Management',
    completionStatus: 'Successfully Deployed on Cloud',
    rating: 5,
    avatarColor: 'bg-rose-500',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
};

export default function StudentSuccessStories() {
  return (
    <section className="py-16 md:py-24 relative" aria-label="Student Success Stories">
      <div className="absolute inset-0 -z-10 bg-gray-50/50 dark:bg-gray-900/30" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-4">
            ✦ Proven Results
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Student{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-teal-500">
              Success Stories
            </span>
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            See how students across India are scoring top grades with our ready-made academic projects and AI guidance.
          </p>
        </motion.div>

        {/* Stories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {SUCCESS_STORIES.map((story, i) => (
            <motion.div
              key={story.id}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-40px' }}
              className="glass rounded-3xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-200/60 dark:border-gray-700/60 flex flex-col h-full"
            >
              {/* Header */}
              <div className="flex items-center gap-3 mb-5">
                <div className={`w-12 h-12 rounded-full ${story.avatarColor} flex items-center justify-center text-white font-bold text-lg shadow-md`}>
                  {story.studentName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-sm">
                    {story.studentName}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {story.course}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="flex-grow space-y-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500 mb-1">
                    Project Purchased
                  </p>
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 leading-snug">
                    {story.projectPurchased}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-gray-500 mb-1">
                    Technology
                  </p>
                  <span className="inline-block px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-md">
                    {story.technology}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-start gap-2 mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    {story.completionStatus}
                  </p>
                </div>
                <div className="flex gap-1">
                  {Array.from({ length: story.rating }).map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
