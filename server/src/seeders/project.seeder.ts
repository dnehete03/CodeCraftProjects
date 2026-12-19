import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { Category } from '../models/category.model';
import { Project } from '../models/project.model';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const CATEGORIES_DATA = [
  { name: 'MERN Stack', slug: 'mern-stack', description: 'Full-stack web apps with MongoDB, Express, React & Node.js', iconName: 'Globe', projectCount: 0, gradient: 'from-blue-500 to-cyan-400' },
  { name: 'Java', slug: 'java', description: 'Enterprise-grade applications with Java & Spring Boot', iconName: 'Code2', projectCount: 0, gradient: 'from-orange-500 to-red-500' },
  { name: 'Python', slug: 'python', description: 'Data-driven projects with Django, Flask & FastAPI', iconName: 'Code2', projectCount: 0, gradient: 'from-yellow-400 to-blue-500' },
  { name: 'PHP', slug: 'php', description: 'Dynamic web solutions with Laravel & CodeIgniter', iconName: 'Server', projectCount: 0, gradient: 'from-indigo-500 to-purple-500' },
  { name: 'Artificial Intelligence', slug: 'ai', description: 'Intelligent systems with deep learning & NLP', iconName: 'Brain', projectCount: 0, gradient: 'from-violet-500 to-fuchsia-500' },
  { name: 'Machine Learning', slug: 'ml', description: 'Predictive models with scikit-learn & TensorFlow', iconName: 'Cpu', projectCount: 0, gradient: 'from-pink-500 to-rose-500' },
  { name: 'Data Science', slug: 'data-science', description: 'Analytics & visualisation with Pandas & Matplotlib', iconName: 'BarChart3', projectCount: 0, gradient: 'from-emerald-500 to-teal-500' },
  { name: 'Cyber Security', slug: 'cyber-security', description: 'Security tools, penetration testing & encryption', iconName: 'ShieldCheck', projectCount: 0, gradient: 'from-red-500 to-orange-500' },
  { name: 'Android', slug: 'android', description: 'Native Android apps with Kotlin & Java', iconName: 'Smartphone', projectCount: 0, gradient: 'from-green-500 to-emerald-500' },
  { name: 'Flutter', slug: 'flutter', description: 'Cross-platform mobile apps with Dart', iconName: 'Smartphone', projectCount: 0, gradient: 'from-sky-400 to-blue-600' },
  { name: 'React', slug: 'react', description: 'Modern SPAs with React 19 & Next.js', iconName: 'Globe', projectCount: 0, gradient: 'from-cyan-400 to-blue-500' },
  { name: 'Node.js', slug: 'nodejs', description: 'Scalable backend APIs with Express & NestJS', iconName: 'Server', projectCount: 0, gradient: 'from-green-500 to-lime-400' },
  { name: 'UI/UX', slug: 'ui-ux', description: 'Design systems, prototypes & responsive layouts', iconName: 'Palette', projectCount: 0, gradient: 'from-fuchsia-500 to-pink-500' },
  { name: 'Cloud Computing', slug: 'cloud-computing', description: 'AWS, Azure & GCP based cloud architectures', iconName: 'Cloud', projectCount: 0, gradient: 'from-blue-500 to-indigo-500' },
  { name: 'DevOps', slug: 'devops', description: 'CI/CD pipelines, Docker & Kubernetes workflows', iconName: 'Container', projectCount: 0, gradient: 'from-slate-500 to-gray-700' },
  { name: 'Internet of Things', slug: 'iot', description: 'IoT devices, sensors & embedded systems', iconName: 'Wifi', projectCount: 0, gradient: 'from-teal-500 to-cyan-500' },
];

const PROJECTS_DATA = [
  {
    title: 'E-Commerce Platform with AI Recommendations',
    slug: 'ecommerce-ai-recommendations',
    description: 'A full-stack MERN e-commerce platform with AI-powered product recommendations, Razorpay payments, admin dashboard and real-time notifications.',
    thumbnail: '',
    technologies: ['React', 'Node.js', 'MongoDB', 'Express'],
    course: 'B.Tech',
    difficulty: 'Advanced',
    features: ['AI Recommendations', 'Payment Gateway', 'Admin Panel', 'Real-time Chat'],
    rating: 4.8,
    reviewCount: 124,
    price: 1999,
    discountPrice: 999,
    isFeatured: true,
    isTrending: true,
    isRecent: false,
    downloads: 342,
    purchaseCount: 289,
    developer: { name: 'Arjun Verma', avatar: '' },
    categorySlug: 'mern-stack',
  },
  {
    title: 'Hospital Management System',
    slug: 'hospital-management-system',
    description: 'Complete hospital management with patient records, appointment scheduling, billing, pharmacy management and role-based access control.',
    thumbnail: '',
    technologies: ['Java', 'Spring Boot', 'MySQL'],
    course: 'MCA',
    difficulty: 'Advanced',
    features: ['Patient Records', 'Appointment System', 'Billing', 'RBAC'],
    rating: 4.6,
    reviewCount: 87,
    price: 1499,
    discountPrice: 799,
    isFeatured: true,
    isTrending: false,
    isRecent: false,
    downloads: 198,
    purchaseCount: 176,
    developer: { name: 'Priya Sharma', avatar: '' },
    categorySlug: 'java',
  },
  {
    title: 'AI Chatbot with NLP Integration',
    slug: 'ai-chatbot-nlp',
    description: 'Intelligent chatbot using Python, TensorFlow and NLTK with natural language processing, sentiment analysis and multi-language support.',
    thumbnail: '',
    technologies: ['Python', 'TensorFlow', 'Flask', 'NLTK'],
    course: 'B.Tech',
    difficulty: 'Advanced',
    features: ['NLP Engine', 'Sentiment Analysis', 'Multi-language', 'Analytics'],
    rating: 4.9,
    reviewCount: 156,
    price: 2499,
    discountPrice: 1299,
    isFeatured: true,
    isTrending: true,
    isRecent: false,
    downloads: 421,
    purchaseCount: 367,
    developer: { name: 'Rahul Kumar', avatar: '' },
    categorySlug: 'python',
  },
  {
    title: 'Online Learning Platform',
    slug: 'online-learning-platform',
    description: 'Feature-rich LMS with video streaming, quizzes, certificates, progress tracking and instructor dashboard built with the MERN stack.',
    thumbnail: '',
    technologies: ['React', 'Node.js', 'MongoDB', 'Socket.IO'],
    course: 'BCA',
    difficulty: 'Intermediate',
    features: ['Video Streaming', 'Quiz Engine', 'Certificates', 'Progress Tracking'],
    rating: 4.7,
    reviewCount: 93,
    price: 1799,
    discountPrice: 899,
    isFeatured: true,
    isTrending: true,
    isRecent: true,
    downloads: 267,
    purchaseCount: 234,
    developer: { name: 'Sneha Patel', avatar: '' },
    categorySlug: 'react',
  },
  {
    title: 'Food Delivery App — Flutter',
    slug: 'food-delivery-flutter',
    description: 'Cross-platform food delivery app with real-time order tracking, payment integration, restaurant dashboard and push notifications.',
    thumbnail: '',
    technologies: ['Flutter', 'Dart', 'Firebase', 'Node.js'],
    course: 'B.Tech',
    difficulty: 'Intermediate',
    features: ['Live Tracking', 'Push Notifications', 'Payments', 'Restaurant Panel'],
    rating: 4.5,
    reviewCount: 68,
    price: 1299,
    discountPrice: null,
    isFeatured: false,
    isTrending: true,
    isRecent: true,
    downloads: 145,
    purchaseCount: 112,
    developer: { name: 'Vikram Singh', avatar: '' },
    categorySlug: 'flutter',
  },
  {
    title: 'Blockchain Voting System',
    slug: 'blockchain-voting-system',
    description: 'Decentralised voting platform using Ethereum smart contracts with voter verification, result transparency and admin controls.',
    thumbnail: '',
    technologies: ['React', 'Solidity', 'Ethereum', 'Node.js'],
    course: 'M.Tech',
    difficulty: 'Advanced',
    features: ['Smart Contracts', 'Voter Verification', 'Result Dashboard', 'Audit Trail'],
    rating: 4.4,
    reviewCount: 42,
    price: 2999,
    discountPrice: 1499,
    isFeatured: false,
    isTrending: false,
    isRecent: true,
    downloads: 89,
    purchaseCount: 73,
    developer: { name: 'Amit Desai', avatar: '' },
    categorySlug: 'react',
  },
  {
    title: 'Inventory Management with Barcode Scanner',
    slug: 'inventory-barcode-scanner',
    description: 'PHP-based inventory management with barcode scanning, stock alerts, supplier management, invoicing and reporting dashboard.',
    thumbnail: '',
    technologies: ['PHP', 'Laravel', 'MySQL', 'jQuery'],
    course: 'BCA',
    difficulty: 'Beginner',
    features: ['Barcode Scanning', 'Stock Alerts', 'Invoicing', 'Reports'],
    rating: 4.3,
    reviewCount: 55,
    price: 999,
    discountPrice: 499,
    isFeatured: false,
    isTrending: false,
    isRecent: false,
    downloads: 134,
    purchaseCount: 121,
    developer: { name: 'Neha Gupta', avatar: '' },
    categorySlug: 'php',
  },
  {
    title: 'Smart Home IoT Dashboard',
    slug: 'smart-home-iot-dashboard',
    description: 'IoT dashboard for smart home automation with sensor data visualisation, device control, scheduling and energy monitoring.',
    thumbnail: '',
    technologies: ['React', 'Python', 'MQTT', 'Raspberry Pi'],
    course: 'B.Tech',
    difficulty: 'Advanced',
    features: ['Device Control', 'Sensor Graphs', 'Scheduling', 'Energy Monitor'],
    rating: 4.6,
    reviewCount: 38,
    price: 1999,
    discountPrice: 1099,
    isFeatured: false,
    isTrending: false,
    isRecent: true,
    downloads: 76,
    purchaseCount: 58,
    developer: { name: 'Karan Mehta', avatar: '' },
    categorySlug: 'python',
  },
];

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('❌ MONGODB_URI is not set in env variables');
    process.exit(1);
  }

  try {
    console.log('🔄 Connecting to database...');
    await mongoose.connect(mongoUri);
    console.log('✅ Connected.');

    // Clear existing
    console.log('🧹 Clearing Categories & Projects...');
    await Category.deleteMany({});
    await Project.deleteMany({});

    // Seed categories first
    console.log('🌱 Seeding Categories...');
    const insertedCategories = await Category.insertMany(CATEGORIES_DATA);
    console.log(`✅ Seeded ${insertedCategories.length} categories.`);

    // Map categories by slug for reference
    const categoryMap: Record<string, mongoose.Types.ObjectId> = {};
    insertedCategories.forEach((cat) => {
      categoryMap[cat.slug] = cat._id as mongoose.Types.ObjectId;
    });

    // Seed projects mapping category ID
    console.log('🌱 Seeding Projects...');
    const projectsToSeed = PROJECTS_DATA.map((proj) => {
      const categoryId = categoryMap[proj.categorySlug];
      if (!categoryId) {
        throw new Error(`Category slug ${proj.categorySlug} not found during seeding`);
      }
      const { categorySlug, ...rest } = proj;
      return {
        ...rest,
        category: categoryId,
      };
    });

    const insertedProjects = await Project.insertMany(projectsToSeed);
    console.log(`✅ Seeded ${insertedProjects.length} projects.`);

    console.log('🎉 Seeding successfully completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
