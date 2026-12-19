import { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Clock, 
  Calendar, 
  ArrowRight
} from 'lucide-react';
import PageTransition from '../components/layout/PageTransition';

const BLOG_CATEGORIES = ['All', 'Web Dev', 'AI & ML', 'Viva Prep', 'Career', 'Cyber Security'];

const BLOG_POSTS = [
  {
    id: 'blog-1',
    title: 'Top 10 Final Year Computer Science Project Ideas for 2026',
    excerpt: 'Discover high-scoring, industry-relevant final year B.Tech and MCA project concepts spanning AI, Blockchain, Full-Stack MERN, and Cloud Computing.',
    category: 'Career',
    author: 'Dr. Alex Vance',
    date: 'August 02, 2026',
    readTime: '6 min read',
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
    featured: true,
    tags: ['Academic', 'CS Projects', 'IEEE Standards']
  },
  {
    id: 'blog-2',
    title: 'How to Crack Your Project Viva Voce: Questions & Answers Guide',
    excerpt: 'Comprehensive guide covering common examiner questions on system architecture, database design, testing methodologies, and deployment.',
    category: 'Viva Prep',
    author: 'Prof. Sarah Jenkins',
    date: 'July 28, 2026',
    readTime: '8 min read',
    image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80',
    featured: false,
    tags: ['Viva Guide', 'College Submission', 'Q&A']
  },
  {
    id: 'blog-3',
    title: 'Building Production-Ready Microservices with Node.js and Kafka',
    excerpt: 'Step-by-step tutorial on event-driven microservice communication, distributed logging, and fault-tolerant architecture.',
    category: 'Web Dev',
    author: 'Marcus Chen',
    date: 'July 20, 2026',
    readTime: '10 min read',
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    featured: false,
    tags: ['Node.js', 'Kafka', 'Microservices']
  },
  {
    id: 'blog-4',
    title: 'Fine-Tuning Llama 3 & OpenAI Models for Custom Academic Datasets',
    excerpt: 'Learn how to fine-tune open-source Large Language Models (LLMs) to construct intelligent domain-specific academic chatbots.',
    category: 'AI & ML',
    author: 'Dr. Alex Vance',
    date: 'July 15, 2026',
    readTime: '12 min read',
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=80',
    featured: false,
    tags: ['AI', 'LLM', 'PyTorch']
  },
  {
    id: 'blog-5',
    title: 'Cyber Security Lab Setup: Intrusion Detection & Penetration Testing',
    excerpt: 'How to construct an isolated virtual lab environment for testing custom network intrusion detection algorithms.',
    category: 'Cyber Security',
    author: 'Prof. Sarah Jenkins',
    date: 'July 10, 2026',
    readTime: '7 min read',
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80',
    featured: false,
    tags: ['Security', 'Wireshark', 'Python']
  }
];

export default function BlogsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = BLOG_POSTS.filter((post) => {
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featuredPost = BLOG_POSTS.find(p => p.featured) || BLOG_POSTS[0];

  return (
    <PageTransition>
      <div className="min-h-screen text-[#1A1D1A] py-12 md:py-16">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAE4D9] border border-[#DDD7CE] text-[#243B36] text-xs font-medium uppercase tracking-wider mb-4">
              <BookOpen className="w-3.5 h-3.5 text-[#C87941]" />
              <span>Engineering Publication</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight mb-4 text-[#1A1D1A]">
              Articles &{' '}
              <span className="italic font-serif text-[#C87941]">
                Technical Guides
              </span>
            </h1>
            <p className="text-[#525852] text-sm sm:text-base leading-relaxed">
              Curriculum insights, viva defense guides, system architecture tutorials, and emerging software paradigms.
            </p>

            {/* Search */}
            <div className="mt-7 relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A918A]" />
              <input
                type="text"
                placeholder="Search articles, topics, or technologies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-[#FFFCF8] border border-[#DDD7CE] rounded-xl text-xs text-[#1A1D1A] placeholder-[#8A918A] shadow-[0_2px_8px_rgba(0,0,0,0.02)] focus:outline-none focus:border-[#243B36]"
              />
            </div>
          </div>

          {/* Featured Post Card */}
          {featuredPost && (
            <div className="bg-[#FFFCF8] rounded-2xl border border-[#DDD7CE] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] mb-12 grid grid-cols-1 md:grid-cols-2 gap-6 group">
              <div className="relative h-64 md:h-auto overflow-hidden bg-[#EFE9DF]">
                <img
                  src={featuredPost.image}
                  alt={featuredPost.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute top-3.5 left-3.5 px-3 py-1 bg-[#243B36] text-[#F7F4EF] text-[10px] font-semibold rounded tracking-wider uppercase">
                  Featured Article
                </div>
              </div>
              <div className="p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4 text-xs text-[#6B6F68] mb-2.5">
                    <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#C87941]" /> {featuredPost.date}</span>
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[#243B36]" /> {featuredPost.readTime}</span>
                  </div>
                  <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#1A1D1A] mb-3 leading-snug group-hover:text-[#243B36] transition-colors">
                    {featuredPost.title}
                  </h2>
                  <p className="text-xs text-[#525852] leading-relaxed mb-6">
                    {featuredPost.excerpt}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-[#EAE4D9]">
                  <span className="text-xs font-medium text-[#6B6F68]">
                    By {featuredPost.author}
                  </span>
                  <button className="px-4 py-2 bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer">
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#C87941]" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Categories Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-hide">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#243B36] text-[#F7F4EF]'
                    : 'bg-[#FFFCF8] text-[#525852] hover:bg-[#F2EDE4] border border-[#DDD7CE]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Blog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="bg-[#FFFCF8] rounded-xl border border-[#DDD7CE] overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  <div className="h-44 overflow-hidden relative bg-[#EFE9DF]">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 bg-[#243B36]/90 backdrop-blur-sm text-[#F7F4EF] text-[10px] font-medium rounded">
                      {post.category}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-2.5 text-[11px] text-[#8A918A] mb-2">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {post.date}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readTime}</span>
                    </div>

                    <h3 className="font-serif text-base font-medium text-[#1A1D1A] mb-2 line-clamp-2 group-hover:text-[#243B36] transition-colors">
                      {post.title}
                    </h3>

                    <p className="text-xs text-[#5D635D] line-clamp-3 leading-relaxed mb-4">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-4 pt-2 flex items-center justify-between border-t border-[#EAE4D9]">
                  <span className="text-[11px] font-medium text-[#6B6F68]">
                    {post.author}
                  </span>
                  <button className="text-[#C87941] hover:text-[#B56A35] text-xs font-medium flex items-center gap-1 transition-all cursor-pointer">
                    <span>Read More</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>

        </div>
      </div>
    </PageTransition>
  );
}
