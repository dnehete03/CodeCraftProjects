import { useOutletContext } from 'react-router-dom';

export default function SeoSettings() {
  const { settings, handleNestedChange } = useOutletContext<any>();

  return (
    <div className="space-y-6 text-xs">
      {/* SEO Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Search Engine Optimization (SEO)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="font-bold text-gray-700 dark:text-gray-300">Website Meta Title</label>
            <input
              type="text"
              value={settings.seo.websiteTitle}
              onChange={(e) => handleNestedChange('seo', 'websiteTitle', e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div className="md:col-span-2">
            <label className="font-bold text-gray-700 dark:text-gray-300">Meta Description</label>
            <textarea
              value={settings.seo.metaDescription}
              onChange={(e) => handleNestedChange('seo', 'metaDescription', e.target.value)}
              className="w-full mt-1 p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white"
              rows={3}
            />
          </div>
          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300">Meta Keywords (comma separated)</label>
            <input
              type="text"
              value={settings.seo.metaKeywords}
              onChange={(e) => handleNestedChange('seo', 'metaKeywords', e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300">Default OG Social Share Image URL</label>
            <input
              type="text"
              value={settings.seo.openGraphImage}
              onChange={(e) => handleNestedChange('seo', 'openGraphImage', e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Social Links Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-gray-900 dark:text-white border-b pb-3">Corporate Social Media Links</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300">Facebook URL</label>
            <input
              type="text"
              value={settings.social.facebook}
              onChange={(e) => handleNestedChange('social', 'facebook', e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300">Instagram URL</label>
            <input
              type="text"
              value={settings.social.instagram}
              onChange={(e) => handleNestedChange('social', 'instagram', e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300">LinkedIn Profile URL</label>
            <input
              type="text"
              value={settings.social.linkedin}
              onChange={(e) => handleNestedChange('social', 'linkedin', e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300">Twitter / X URL</label>
            <input
              type="text"
              value={settings.social.twitter}
              onChange={(e) => handleNestedChange('social', 'twitter', e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300">YouTube Channel URL</label>
            <input
              type="text"
              value={settings.social.youtube}
              onChange={(e) => handleNestedChange('social', 'youtube', e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700 dark:text-gray-300">GitHub Organization URL</label>
            <input
              type="text"
              value={settings.social.github}
              onChange={(e) => handleNestedChange('social', 'github', e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
