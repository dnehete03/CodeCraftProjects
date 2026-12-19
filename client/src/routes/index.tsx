import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import LoginLayout from '../layouts/LoginLayout';
import ProtectedLayout from '../layouts/ProtectedLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import GuestRoute from '../components/layout/GuestRoute';
import AdminGuard from '../components/layout/AdminGuard';
import AdminLogin from '../pages/auth/AdminLogin';
import AdminDashboardLayout from '../layouts/AdminDashboardLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminNotFound404 from '../pages/errors/AdminNotFound404';
import Home from '../pages/Home';
import Projects from '../pages/Projects';
import ProjectDetails from '../pages/ProjectDetails';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import VerifyOTP from '../pages/auth/VerifyOTP';
import StudentDashboard from '../pages/student/Dashboard';
import StudentWishlist from '../pages/student/StudentWishlist';
import StudentCart from '../pages/student/StudentCart';
import StudentCheckout from '../pages/student/StudentCheckout';
import StudentPurchasedProjects from '../pages/student/StudentPurchasedProjects';
import StudentDownloads from '../pages/student/StudentDownloads';
import StudentOrders from '../pages/student/StudentOrders';
import StudentProfilePage from '../pages/student/Profile';
import StudentSettings from '../pages/student/Settings';
import StudentNotifications from '../pages/student/Notifications';
import StudentSupport from '../pages/student/Support';
import StudentSecurity from '../pages/student/Security';
import StudentDocumentation from '../pages/student/StudentDocumentation';
import StudentHelpCenter from '../pages/student/StudentHelpCenter';
import StudentPrivacy from '../pages/student/StudentPrivacy';
import StudentTerms from '../pages/student/StudentTerms';
import StudentFAQ from '../pages/student/StudentFAQ';
import StudentSystemStatus from '../pages/student/StudentSystemStatus';
import InterviewDashboard from '../pages/student/interview/InterviewDashboard';
import InterviewSelection from '../pages/student/interview/InterviewSelection';
import InterviewSessionPage from '../pages/student/interview/InterviewSessionPage';
import InterviewResultPage from '../pages/student/interview/InterviewResultPage';
import OrderSuccess from '../pages/student/OrderSuccess';

import OrderFailed from '../pages/student/OrderFailed';
import MyInvoices from '../pages/student/MyInvoices';
import StudentRefunds from '../pages/student/StudentRefunds';
import AdminRefunds from '../pages/admin/AdminRefunds';
import AdminLicenses from '../pages/admin/AdminLicenses';
import AdminPayments from '../pages/admin/AdminPayments';
import AdminInvoices from '../pages/admin/AdminInvoices';
import AdminRevenue from '../pages/admin/AdminRevenue';
import AdminNotifications from '../pages/admin/AdminNotifications';

import AdminStudents from '../pages/admin/AdminStudents';
import StudentProfile from '../pages/admin/StudentProfile';
import AdminOrders from '../pages/admin/AdminOrders';
import OrderDetails from '../pages/admin/OrderDetails';
import AdminReviews from '../pages/admin/AdminReviews';
import ReviewDetails from '../pages/admin/ReviewDetails';
import AdminCoupons from '../pages/admin/AdminCoupons';
import AdminWebsite from '../pages/admin/AdminWebsite';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import AdminProjects from '../pages/admin/AdminProjects';
import AdminCategories from '../pages/admin/AdminCategories';
import AdminProfile from '../pages/admin/AdminProfile';
import AdminSettings from '../pages/admin/AdminSettings';
import CompanySettings from '../pages/admin/settings/CompanySettings';
import TaxSettings from '../pages/admin/settings/TaxSettings';
import CurrencySettings from '../pages/admin/settings/CurrencySettings';
import PaymentSettings from '../pages/admin/settings/PaymentSettings';
import SecuritySettings from '../pages/admin/settings/SecuritySettings';
import FileSettings from '../pages/admin/settings/FileSettings';
import DownloadSettings from '../pages/admin/settings/DownloadSettings';
import RefundSettings from '../pages/admin/settings/RefundSettings';
import CouponSettings from '../pages/admin/settings/CouponSettings';
import NotificationSettings from '../pages/admin/settings/NotificationSettings';
import EmailSettings from '../pages/admin/settings/EmailSettings';
import SeoSettings from '../pages/admin/settings/SeoSettings';
import MaintenanceSettings from '../pages/admin/settings/MaintenanceSettings';
import AdminChangePassword from '../pages/admin/AdminChangePassword';
import AdminActivityLogs from '../pages/admin/AdminActivityLogs';
import AdminAuditLogs from '../pages/admin/AdminAuditLogs';
import AdminSystemMonitoring from '../pages/admin/AdminSystemMonitoring';

import AdminDocumentation from '../pages/admin/AdminDocumentation';
import AdminHelp from '../pages/admin/AdminHelp';
import AdminPrivacy from '../pages/admin/AdminPrivacy';
import AdminTerms from '../pages/admin/AdminTerms';
import AdminSupport from '../pages/admin/AdminSupport';
import AdminSystemStatus from '../pages/admin/AdminSystemStatus';
import AdminReports from '../pages/admin/AdminReports';

import Categories from '../pages/Categories';
import AiProjectFinder from '../pages/AiProjectFinder';
import PricingPage from '../pages/PricingPage';
import BlogsPage from '../pages/BlogsPage';
import AboutPage from '../pages/AboutPage';
import ContactPage from '../pages/ContactPage';
import CareersPage from '../pages/CareersPage';
import { SearchPage } from '../pages/SearchPage';
import ChatbotPage from '../pages/ChatbotPage';

import PrivacyPolicyPage from '../pages/legal/PrivacyPolicyPage';
import TermsOfServicePage from '../pages/legal/TermsOfServicePage';
import RefundPolicyPage from '../pages/legal/RefundPolicyPage';
import CancellationPolicyPage from '../pages/legal/CancellationPolicyPage';

import HelpCenterPage from '../pages/support/HelpCenterPage';
import FAQPage from '../pages/support/FAQPage';
import SystemStatusPage from '../pages/support/SystemStatusPage';
import StudentRouteGuard from '../components/layout/StudentRouteGuard';

import { NotFoundPage } from '../pages/error/NotFoundPage';
import { UnauthorizedPage } from '../pages/error/UnauthorizedPage';
import { ForbiddenPage } from '../pages/error/ForbiddenPage';
import { ServerErrorPage } from '../pages/error/ServerErrorPage';
import { OfflinePage } from '../pages/error/OfflinePage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />, 
    errorElement: <NotFoundPage />, 
    children: [
      { index: true, element: <Home /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'chatbot', element: <ChatbotPage /> },
      { path: 'projects', element: <Projects /> },
      { path: 'projects/:slug', element: <ProjectDetails /> },
      { path: 'categories', element: <Categories /> },

      { path: 'ai-project-finder', element: <AiProjectFinder /> },
      { path: 'ai-center', element: <Navigate to="/ai-project-finder" replace /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'blogs', element: <BlogsPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'careers', element: <CareersPage /> },

      // Legal routes
      { path: 'privacy', element: <PrivacyPolicyPage /> },
      { path: 'terms', element: <TermsOfServicePage /> },
      { path: 'refund-policy', element: <RefundPolicyPage /> },
      { path: 'cancellation-policy', element: <CancellationPolicyPage /> },

      // Support & Public Hub routes
      { path: 'help-center', element: <HelpCenterPage /> },
      { path: 'help', element: <Navigate to="/help-center" replace /> },
      { path: 'faq', element: <FAQPage /> },
      { path: 'faqs', element: <Navigate to="/faq" replace /> },
      { path: 'system-status', element: <SystemStatusPage /> },
      { path: 'status', element: <Navigate to="/system-status" replace /> },
      { path: 'report-issue', element: <Navigate to="/contact?category=Project+Setup+Help&subject=Issue+Report" replace /> },

      // Protected Documentation route (accessible to authenticated students; redirects guests to login)
      { 
        path: 'documentation', 
        element: (
          <StudentRouteGuard>
            <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <StudentDocumentation />
            </div>
          </StudentRouteGuard>
        ) 
      },
      { path: 'docs', element: <Navigate to="/documentation" replace /> },

      { path: '401', element: <UnauthorizedPage /> },
      { path: '403', element: <ForbiddenPage /> },
      { path: '500', element: <ServerErrorPage /> },
      { path: 'offline', element: <OfflinePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },

  // Auth pages — Fullscreen dedicated layout, NO Navbar, NO Footer
  {
    element: <LoginLayout />,
    children: [
      { path: 'admin/login', element: <AdminLogin /> },

      {
        element: <GuestRoute />,
        children: [
          { path: 'student/login', element: <Login /> },
          { path: 'student/register', element: <Register /> },
          { path: 'login', element: <Navigate to="/student/login" replace /> },
          { path: 'register', element: <Navigate to="/student/register" replace /> },
          { path: 'forgot-password', element: <ForgotPassword /> },
          { path: 'reset-password', element: <ResetPassword /> },
          { path: 'verify-email', element: <VerifyOTP /> },
        ],
      },
    ],
  },

  // Student Protected routes — fullscreen, NO public Navbar or Footer
  {
    element: <ProtectedLayout />, 
    children: [
      {
        element: <DashboardLayout />, 
        children: [
          { path: 'student/dashboard', element: <StudentDashboard /> },
          { path: 'student/projects', element: <Projects /> },
          { path: 'student/projects/:slug', element: <ProjectDetails /> },
          { path: 'student/checkout', element: <StudentCheckout /> },
          { path: 'student/purchased-projects', element: <StudentPurchasedProjects /> },
          { path: 'student/purchases', element: <StudentPurchasedProjects /> },
          { path: 'student/downloads', element: <StudentDownloads /> },
          { path: 'student/orders', element: <StudentOrders /> },
          { path: 'student/wishlist', element: <StudentWishlist /> },
          { path: 'student/cart', element: <StudentCart /> },
          { path: 'student/profile', element: <StudentProfilePage /> },
          { path: 'student/settings', element: <StudentSettings /> },
          { path: 'student/notifications', element: <StudentNotifications /> },
          { path: 'student/security', element: <StudentSecurity /> },
          { path: 'student/order-success/:orderId', element: <OrderSuccess /> },
          { path: 'student/order-failed', element: <OrderFailed /> },
          { path: 'student/invoices', element: <MyInvoices /> },
          { path: 'student/refunds', element: <StudentRefunds /> },
          { path: 'student/support', element: <StudentSupport /> },
          { path: 'student/documentation', element: <StudentDocumentation /> },
          { path: 'student/help-center', element: <StudentHelpCenter /> },
          { path: 'student/help', element: <StudentHelpCenter /> },
          { path: 'student/privacy', element: <StudentPrivacy /> },
          { path: 'student/terms', element: <StudentTerms /> },
          { path: 'student/faq', element: <StudentFAQ /> },
          { path: 'student/system-status', element: <StudentSystemStatus /> },
          { path: 'student/interview', element: <InterviewDashboard /> },
          { path: 'student/interview/start', element: <InterviewSelection /> },
          { path: 'student/interview/session/:id', element: <InterviewSessionPage /> },
          { path: 'student/interview/result/:id', element: <InterviewResultPage /> },

        ],
      },
    ],
  },

  // Admin routes — fullscreen, NO public Navbar or Footer
  {
    path: '/admin',
    element: <AdminGuard />,
    children: [
      {
        element: <AdminDashboardLayout />,
        children: [
          { path: 'dashboard', element: <AdminDashboard /> },
          { path: 'projects', element: <AdminProjects /> },
          { path: 'categories', element: <AdminCategories /> },
          { path: 'orders', element: <AdminOrders /> },
          { path: 'orders/:id', element: <OrderDetails /> },
          { path: 'payments', element: <AdminPayments /> },
          { path: 'invoices', element: <AdminInvoices /> },
          { path: 'revenue', element: <AdminRevenue /> },
          { path: 'notifications', element: <AdminNotifications /> },
          { path: 'refunds', element: <AdminRefunds /> },
          { path: 'students', element: <AdminStudents /> },
          { path: 'students/:id', element: <StudentProfile /> },
          { path: 'reviews', element: <AdminReviews /> },
          { path: 'reviews/:id', element: <ReviewDetails /> },
          { path: 'coupons', element: <AdminCoupons /> },
          { path: 'licenses', element: <AdminLicenses /> },
          { path: 'website', element: <AdminWebsite /> },
          { path: 'analytics', element: <AdminAnalytics /> },
          {
            path: 'settings',
            element: <AdminSettings />,
            children: [
              { index: true, element: <Navigate to="company" replace /> },
              { path: 'company', element: <CompanySettings /> },
              { path: 'tax', element: <TaxSettings /> },
              { path: 'currency', element: <CurrencySettings /> },
              { path: 'payment', element: <PaymentSettings /> },
              { path: 'security', element: <SecuritySettings /> },
              { path: 'files', element: <FileSettings /> },
              { path: 'downloads', element: <DownloadSettings /> },
              { path: 'refunds', element: <RefundSettings /> },
              { path: 'coupons', element: <CouponSettings /> },
              { path: 'notifications', element: <NotificationSettings /> },
              { path: 'email', element: <EmailSettings /> },
              { path: 'seo', element: <SeoSettings /> },
              { path: 'maintenance', element: <MaintenanceSettings /> },
            ]
          },
          { path: 'profile', element: <AdminProfile /> },
          { path: 'change-password', element: <AdminChangePassword /> },
          { path: 'activity-logs', element: <AdminActivityLogs /> },
          { path: 'audit-logs', element: <AdminAuditLogs /> },
          { path: 'system', element: <AdminSystemMonitoring /> },
          { path: 'monitoring', element: <AdminSystemMonitoring /> },
          { path: 'documentation', element: <AdminDocumentation /> },
          { path: 'help', element: <AdminHelp /> },
          { path: 'privacy', element: <AdminPrivacy /> },
          { path: 'terms', element: <AdminTerms /> },
          { path: 'support', element: <AdminSupport /> },
          { path: 'system-status', element: <AdminSystemStatus /> },
          { path: 'reports', element: <AdminReports /> },
          { path: '*', element: <AdminNotFound404 /> },
        ]
      },
    ],
  },
]);

