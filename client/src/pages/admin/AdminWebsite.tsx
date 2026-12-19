import React, { useState } from 'react';
import { Globe, Layout, Folder, MessageSquare, HelpCircle, Mail, Share2, Settings } from 'lucide-react';
import BannerManagement from '../../components/admin/website/BannerManagement';
import FeaturedProjects from '../../components/admin/website/FeaturedProjects';
import TestimonialManagement from '../../components/admin/website/TestimonialManagement';
import FAQManagement from '../../components/admin/website/FAQManagement';
import ContactSettings from '../../components/admin/website/ContactSettings';
import SocialLinks from '../../components/admin/website/SocialLinks';
import WebsiteSettings from '../../components/admin/website/WebsiteSettings';

type ActiveTab = 'banners' | 'featured' | 'testimonials' | 'faqs' | 'contact' | 'social' | 'settings';

export const AdminWebsite: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('banners');

  const tabs = [
    { id: 'banners', label: 'Banners', icon: Layout },
    { id: 'featured', label: 'Featured Projects', icon: Folder },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
    { id: 'faqs', label: 'FAQs', icon: HelpCircle },
    { id: 'contact', label: 'Contact Details', icon: Mail },
    { id: 'social', label: 'Social Links', icon: Share2 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/80 dark:border-gray-700/85 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white">Website CMS</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Configure promotional sliders, client testimonials, general parameters and offline modes</p>
          </div>
        </div>
      </div>

      {/* Tab Navigation Menu */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-gray-100 dark:bg-gray-850 rounded-2xl border border-gray-200/60 dark:border-gray-800 max-w-fit">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-gray-800 text-indigo-650 dark:text-indigo-400 shadow-sm border border-gray-200/40 dark:border-gray-700/50'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents Frame */}
      <div className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 shadow-sm p-6 backdrop-blur-md">
        {activeTab === 'banners' && <BannerManagement />}
        {activeTab === 'featured' && <FeaturedProjects />}
        {activeTab === 'testimonials' && <TestimonialManagement />}
        {activeTab === 'faqs' && <FAQManagement />}
        {activeTab === 'contact' && <ContactSettings />}
        {activeTab === 'social' && <SocialLinks />}
        {activeTab === 'settings' && <WebsiteSettings />}
      </div>
    </div>
  );
};
export default AdminWebsite;
