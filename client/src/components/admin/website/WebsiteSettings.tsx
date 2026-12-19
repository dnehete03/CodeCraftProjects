import { useState, useEffect } from 'react';
import type * as React from 'react';
import { Save, Image as ImageIcon, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { AdminWebsiteAPI } from '../../../api/adminWebsite.api';
// Removed unused WebsiteSetting type import

export const WebsiteSettings: React.FC = () => {
  const [websiteName, setWebsiteName] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#4f46e5');
  const [secondaryColor, setSecondaryColor] = useState('#06b6d4');
  const [footerText, setFooterText] = useState('');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // Logo / Favicon Upload
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await AdminWebsiteAPI.getSettings();
      if (res.data) {
        setWebsiteName(res.data.websiteName);
        setPrimaryColor(res.data.primaryColor || '#4f46e5');
        setSecondaryColor(res.data.secondaryColor || '#06b6d4');
        setFooterText(res.data.footerText || '');
        setMaintenanceMode(res.data.maintenanceMode);
        setLogoPreview(res.data.logo || null);
        setFaviconPreview(res.data.favicon || null);
      }
    } catch (err: any) {
      setError('Failed to fetch website settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleFaviconChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFaviconFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setFaviconPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('websiteName', websiteName.trim());
    formData.append('primaryColor', primaryColor);
    formData.append('secondaryColor', secondaryColor);
    formData.append('footerText', footerText.trim());
    formData.append('maintenanceMode', String(maintenanceMode));
    if (logoFile) {
      formData.append('logo', logoFile);
    }
    if (faviconFile) {
      formData.append('favicon', faviconFile);
    }

    try {
      setSaving(true);
      setError(null);
      setSuccess(false);
      await AdminWebsiteAPI.updateSettings(formData);
      setSuccess(true);
      setLogoFile(null);
      setFaviconFile(null);
      setTimeout(() => setSuccess(false), 3000);
      fetchSettings();
    } catch (err: any) {
      setError('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-xl w-48" />
        <div className="h-64 bg-gray-150 dark:bg-gray-800 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">General Website Settings</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">Configure theme appearance, colors, favicon and maintenance status</p>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-4 bg-rose-50 dark:bg-rose-955/20 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-450 rounded-xl text-sm">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2.5 p-4 bg-emerald-50 dark:bg-emerald-955/20 border border-emerald-100 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-xl text-sm">
          <CheckCircle className="w-4 h-4" />
          Settings saved successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200/60 dark:border-gray-700/80 p-6 shadow-sm space-y-6">
        {/* Brand Name */}
        <div>
          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
            Website Brand Name *
          </label>
          <input
            type="text"
            value={websiteName}
            onChange={(e) => setWebsiteName(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
          />
        </div>

        {/* Logo and Favicon Files */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Website Logo
            </label>
            <div className="mt-2 flex items-center gap-4">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo Preview" className="h-10 max-w-[120px] object-contain rounded border dark:border-gray-700" />
              ) : (
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-900 rounded border dark:border-gray-700 flex items-center justify-center text-gray-400">
                  <ImageIcon className="w-5 h-5" />
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleLogoChange} className="text-xs text-gray-500 cursor-pointer" />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Website Favicon
            </label>
            <div className="mt-2 flex items-center gap-4">
              {faviconPreview ? (
                <img src={faviconPreview} alt="Favicon Preview" className="w-8 h-8 object-contain rounded border dark:border-gray-700" />
              ) : (
                <div className="w-8 h-8 bg-gray-100 dark:bg-gray-900 rounded border dark:border-gray-700 flex items-center justify-center text-gray-400">
                  <ImageIcon className="w-4 h-4" />
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleFaviconChange} className="text-xs text-gray-500 cursor-pointer" />
            </div>
          </div>
        </div>

        {/* Color Palette Choice */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Primary Theme Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer border border-gray-200 dark:border-gray-700"
              />
              <span className="text-sm font-mono text-gray-600 dark:text-gray-450 uppercase">{primaryColor}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Secondary Accent Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => setSecondaryColor(e.target.value)}
                className="w-10 h-10 rounded-xl cursor-pointer border border-gray-200 dark:border-gray-700"
              />
              <span className="text-sm font-mono text-gray-600 dark:text-gray-450 uppercase">{secondaryColor}</span>
            </div>
          </div>
        </div>

        {/* Footer info & Maintenance Mode */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Footer Text
            </label>
            <input
              type="text"
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Maintenance Mode Status
            </label>
            <select
              value={String(maintenanceMode)}
              onChange={(e) => setMaintenanceMode(e.target.value === 'true')}
              className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-gray-900 dark:text-white"
            >
              <option value="false">Live (Publicly Accessible)</option>
              <option value="true">Under Maintenance (Offline Mode)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end pt-4 border-t border-gray-100 dark:border-gray-700">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-600/10 transition-all disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};
export default WebsiteSettings;
