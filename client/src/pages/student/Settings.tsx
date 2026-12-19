import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Globe, Loader2, Save } from 'lucide-react';
import { StudentProfileAPI } from '../../api/studentProfile.api';
import toast from 'react-hot-toast';

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Notification & Theme settings
  const [settings, setSettings] = useState({
    theme: 'system' as 'light' | 'dark' | 'system',
    language: 'english',
    emailNotifications: true,
    marketingEmails: false,
    orderEmails: true,
    downloadEmails: true,
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await StudentProfileAPI.getProfile();
        const data = res.data;
        if (data.notificationSettings) {
          setSettings(prev => ({
            ...prev,
            emailNotifications: !!data.notificationSettings?.emailNotifications,
            marketingEmails: !!data.notificationSettings?.offers,
            orderEmails: !!data.notificationSettings?.orderUpdates,
          }));
        }
        if (data.privacySettings) {
          setSettings(prev => ({
            ...prev,
            theme: (data.privacySettings as any).theme || 'system',
            language: (data.privacySettings as any).language || 'english',
          }));
        }
      } catch (error) {
        toast.error('Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      await StudentProfileAPI.updateSettings({
        notificationSettings: {
          emailNotifications: settings.emailNotifications,
          offers: settings.marketingEmails,
          orderUpdates: settings.orderEmails,
        },
        privacySettings: {
          showProfile: true,
          showActivity: true,
          theme: settings.theme,
          language: settings.language,
        } as any
      });
      toast.success('Settings updated successfully');
    } catch (error) {
      toast.error('Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500 mb-4" />
        <p className="text-gray-500 font-medium">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-500/10 flex items-center justify-center">
            <SettingsIcon className="w-7 h-7 text-primary-500" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">App Settings</h1>
            <p className="text-gray-500 mt-1">Manage your appearance, language, and notification preferences.</p>
          </div>
        </div>

        <div className="space-y-8 max-w-2xl">
          {/* Appearance & Language */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
              <Globe className="w-5 h-5 text-blue-500" /> Preferences
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Theme</label>
                <select 
                  value={settings.theme}
                  onChange={(e) => setSettings(s => ({ ...s, theme: e.target.value as any }))}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white transition-all appearance-none cursor-pointer"
                >
                  <option value="light">Light Mode</option>
                  <option value="dark">Dark Mode</option>
                  <option value="system">System Default</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Language</label>
                <select 
                  value={settings.language}
                  onChange={(e) => setSettings(s => ({ ...s, language: e.target.value }))}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white transition-all appearance-none cursor-pointer"
                >
                  <option value="english">English (US)</option>
                  <option value="spanish">Spanish</option>
                  <option value="french">French</option>
                  <option value="german">German</option>
                  <option value="hindi">Hindi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Email Notifications */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3">
              Email Notifications
            </h3>
            <div className="space-y-4">
              {[
                { id: 'emailNotifications', label: 'All Email Notifications', desc: 'Enable or disable all email communications' },
                { id: 'orderEmails', label: 'Order Updates', desc: 'Receive emails about your purchases and invoices' },
                { id: 'downloadEmails', label: 'Download Ready', desc: 'Get notified when your files are ready to download' },
                { id: 'marketingEmails', label: 'Marketing & Promos', desc: 'Receive special offers and new project announcements' },
              ].map((toggle) => (
                <div key={toggle.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 hover:bg-white dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
                  <div className="pr-4">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{toggle.label}</h4>
                    <p className="text-sm text-gray-500 mt-1">{toggle.desc}</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={(settings as any)[toggle.id]}
                      onChange={(e) => {
                        if (toggle.id === 'emailNotifications' && !e.target.checked) {
                          setSettings(s => ({ ...s, emailNotifications: false, orderEmails: false, downloadEmails: false, marketingEmails: false }));
                        } else {
                          setSettings(s => ({ ...s, [toggle.id]: e.target.checked }));
                        }
                      }}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-500"></div>
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 dark:border-gray-800 flex justify-end">
             <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="px-6 py-3 bg-primary-500 text-white font-semibold rounded-xl hover:bg-primary-600 transition-all disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-primary-500/30"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
              Save Preferences
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
