import { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Settings, Save, Building, Percent, DollarSign, CreditCard, Shield, HardDrive,
  Download, RefreshCw, Tag, Bell, Mail, Globe, Wrench, Loader2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import authApi from '../../api/auth.api';

export default function AdminSettings() {
  const location = useLocation();
  const navigate = useNavigate();

  // Extract active tab name from relative path segment
  const pathParts = location.pathname.split('/');
  const activeTab = pathParts[pathParts.length - 1] === 'settings' ? 'company' : pathParts[pathParts.length - 1];

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState<any>({
    company: {
      companyName: '', logo: '', favicon: '', companyEmail: '', supportEmail: '',
      supportPhone: '', websiteUrl: '', address: '', city: '', state: '', country: 'India',
      postalCode: '', timezone: 'Asia/Kolkata', language: 'en', dateFormat: 'DD/MM/YYYY',
      gstNumber: '', panNumber: '', cinNumber: ''
    },
    tax: {
      gstPercentage: 18, cgst: 9, sgst: 9, igst: 18, gstEnabled: true,
      gstNumber: '', gstInvoicePrefix: 'INV-GST-', taxModel: 'Global'
    },
    currency: {
      defaultCurrency: 'INR', currencySymbol: '₹',
      exchangeRates: [
        { code: 'INR', symbol: '₹', rate: 1 },
        { code: 'USD', symbol: '$', rate: 0.012 },
        { code: 'EUR', symbol: '€', rate: 0.011 },
        { code: 'GBP', symbol: '£', rate: 0.0094 },
        { code: 'AED', symbol: 'AED', rate: 0.044 },
        { code: 'CAD', symbol: 'C$', rate: 0.016 },
        { code: 'AUD', symbol: 'A$', rate: 0.018 },
        { code: 'JPY', symbol: '¥', rate: 1.85 }
      ]
    },
    payment: {
      razorpay: true, stripe: false, paypal: false, cash: false, upi: true, bankTransfer: true
    },
    email: {
      smtpHost: 'smtp.gmail.com', smtpPort: 587, smtpUsername: '', smtpPassword: '',
      senderEmail: 'noreply@codecraft.com', senderName: 'CodeCraft Projects', replyTo: 'support@codecraft.com'
    },
    security: {
      jwtExpiry: '7d', refreshTokenExpiry: '30d', passwordPolicy: 'Medium',
      otpExpiryMinutes: 10, maxLoginAttempts: 5, sessionTimeoutMinutes: 60
    },
    fileSettings: {
      maxImageSizeMB: 5, maxZipSizeMB: 200, allowedFileTypes: ['zip', 'pdf', 'png', 'jpg'], storageType: 'Local'
    },
    downloads: {
      downloadLimit: 10, licenseExpiryDays: 365, secureUrlExpiryMinutes: 5
    },
    refunds: {
      refundWindowDays: 7, refundPercentage: 100, manualApprovalRequired: true, autoRefund: false
    },
    coupons: {
      maxDiscountAmount: 5000, minOrderAmount: 499, couponExpiryDays: 30, maxUsagePerUser: 3
    },
    notifications: {
      emailNotifications: true, pushNotifications: true, smsNotifications: false, adminAlerts: true, studentAlerts: true
    },
    social: {
      facebook: '', instagram: '', linkedin: '', twitter: '', youtube: '', github: ''
    },
    seo: {
      websiteTitle: '', metaDescription: '', metaKeywords: '', openGraphImage: '', favicon: ''
    },
    maintenance: {
      enabled: false, customMessage: 'We are performing system maintenance.', estimatedTime: '2 Hours'
    }
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await authApi.get('/admin/settings').then(r => r.data);
      if (res.success && res.data) {
        setSettings((prev: any) => ({ ...prev, ...res.data }));
      }
    } catch (err: any) {
      toast.error('Failed to load business settings');
    } finally {
      setLoading(false);
    }
  };

  const handleNestedChange = (section: string, field: string, value: any) => {
    setSettings((prev: any) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleSave = async (section?: string) => {
    setSaving(true);
    try {
      const payload = section ? { [section]: settings[section] } : settings;
      const res = await authApi.patch('/admin/settings', payload).then(r => r.data);
      if (res.success) {
        toast.success('Business settings updated successfully');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Only Super Admin can modify global settings');
    } finally {
      setSaving(false);
    }
  };

  const navTabs = [
    { id: 'company', label: 'Company Info', icon: Building },
    { id: 'tax', label: 'GST & Tax', icon: Percent },
    { id: 'currency', label: 'Currency', icon: DollarSign },
    { id: 'payment', label: 'Payments', icon: CreditCard },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'files', label: 'File Storage', icon: HardDrive },
    { id: 'downloads', label: 'Downloads', icon: Download },
    { id: 'refunds', label: 'Refunds', icon: RefreshCw },
    { id: 'coupons', label: 'Coupons', icon: Tag },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'email', label: 'SMTP Email', icon: Mail },
    { id: 'seo', label: 'SEO & Social', icon: Globe },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500 mb-4" />
        <p className="text-gray-500 text-xs font-semibold">Loading Business Configurations...</p>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-500">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-black text-gray-900 dark:text-white tracking-tight">
              Business Configuration Engine
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              Super Admin Global Marketplace Configurations
            </p>
          </div>
        </div>

        <button
          onClick={() => handleSave()}
          disabled={saving}
          className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-primary-500/20 flex items-center justify-center gap-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Changes</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Sidebar */}
        <div className="lg:col-span-1 space-y-1 bg-white dark:bg-gray-900 p-3 rounded-2xl border border-gray-200 dark:border-gray-800 h-fit">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => navigate(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all text-left ${
                  activeTab === tab.id
                    ? 'bg-primary-600 text-white shadow-md shadow-primary-500/20'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 space-y-6">
          <Outlet context={{ settings, handleNestedChange, handleSave, saving }} />
        </div>
      </div>
    </div>
  );
}
