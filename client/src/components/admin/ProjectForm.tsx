import React, { useState, useEffect } from 'react';
import { X, Upload, Save, Loader2, Image as ImageIcon, FileArchive, AlertCircle, Sparkles, CheckCircle, Trash2, ExternalLink } from 'lucide-react';
import { AdminProjectsAPI } from '../../api/adminProjects.api';
import type { AdminProject } from '../../api/adminProjects.api';
import { AiProjectModal } from './ai/AiProjectModal';
import type { AICompletePackageResult } from '../../api/ai.api';
import { API_URL } from '../../config';


interface Category {
  _id: string;
  name: string;
}

interface ProjectFormProps {
  project?: AdminProject | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const ProjectForm: React.FC<ProjectFormProps> = ({ project, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  // ── Text / scalar form states ──────────────────────────────────────────────
  const [title, setTitle] = useState(project?.title || '');
  const [shortDescription, setShortDescription] = useState(project?.shortDescription || '');
  const [description, setDescription] = useState(project?.description || '');
  const [price, setPrice] = useState(project?.price?.toString() || '');
  const [discountPrice, setDiscountPrice] = useState(project?.discountPrice?.toString() || '');
  const [categoryId, setCategoryId] = useState(project?.category?._id || '');
  const [status, setStatus] = useState<'Published' | 'Draft'>(project?.status || 'Draft');
  const [isFeatured, setIsFeatured] = useState(project?.featured || project?.isFeatured || false);
  const [technologies, setTechnologies] = useState(project?.technologies?.join(', ') || '');
  const [seoTitle, setSeoTitle] = useState(project?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(project?.seoDescription || '');

  // ── Existing file URLs (from DB) ───────────────────────────────────────────
  // These are shown in the form. When the admin doesn't select a new file,
  // the backend keeps the existing value (we don't send the field at all).
  const [existingThumbnail, setExistingThumbnail] = useState<string>(project?.thumbnail || '');
  const [existingImages, setExistingImages] = useState<string[]>(project?.images || []);
  const [existingZipFile, setExistingZipFile] = useState<string>(project?.zipFile || '');

  // ── New files selected by admin (File objects) ─────────────────────────────
  const [newThumbnailFile, setNewThumbnailFile] = useState<File | null>(null);
  const [newZipFile, setNewZipFile] = useState<File | null>(null);
  const [newGalleryFiles, setNewGalleryFiles] = useState<FileList | null>(null);

  // Derived previews for newly selected files
  const [thumbnailPreview, setThumbnailPreview] = useState<string>('');

  useEffect(() => {
    // Fetch categories for the dropdown
    fetch(`${API_URL}/categories`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setCategories(data.data || []);
      })
      .catch((err) => console.error('Failed to fetch categories', err));
  }, []);

  // Create local object-URL preview when admin picks a new thumbnail
  useEffect(() => {
    if (!newThumbnailFile) {
      setThumbnailPreview('');
      return;
    }
    const url = URL.createObjectURL(newThumbnailFile);
    setThumbnailPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [newThumbnailFile]);

  const handleApplyAiPackage = (pkg: Partial<AICompletePackageResult>) => {
    if (pkg.title) setTitle(pkg.title);
    if (pkg.shortDescription) setShortDescription(pkg.shortDescription);
    if (pkg.description) setDescription(pkg.description);
    if (pkg.technologies) setTechnologies(pkg.technologies.join(', '));
    if (pkg.seoTitle) setSeoTitle(pkg.seoTitle);
    if (pkg.seoDescription) setSeoDescription(pkg.seoDescription);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('shortDescription', shortDescription);
      formData.append('description', description);
      formData.append('price', price);
      if (discountPrice) formData.append('discountPrice', discountPrice);
      formData.append('category', categoryId);
      formData.append('status', status);
      formData.append('featured', String(isFeatured));
      formData.append('seoTitle', seoTitle);
      formData.append('seoDescription', seoDescription);

      const techArray = technologies.split(',').map((t: string) => t.trim()).filter(Boolean);
      formData.append('technologies', JSON.stringify(techArray));

      // ── Files: only append if admin selected a NEW file ─────────────────
      // Backend preserves the existing value when a field is absent from FormData.
      if (newThumbnailFile) {
        formData.append('thumbnail', newThumbnailFile);
      }
      if (newZipFile) {
        formData.append('zipFile', newZipFile);
      }
      if (newGalleryFiles && newGalleryFiles.length > 0) {
        Array.from(newGalleryFiles).forEach((file) => {
          formData.append('images', file);
        });
      }

      if (project) {
        await AdminProjectsAPI.updateProject(project._id, formData as any);
      } else {
        await AdminProjectsAPI.createProject(formData as any);
      }

      onSuccess();
    } catch (err: any) {
      const status = err.response?.status;
      // Controllers return { message } but global errorHandler returns { error }
      const serverMessage = err.response?.data?.message || err.response?.data?.error;

      let userMessage: string;
      if (status === 401) {
        userMessage = serverMessage || 'Your admin session has expired. Please log in again.';
      } else if (status === 403) {
        userMessage = serverMessage || 'You do not have permission to save projects.';
      } else if (status === 409) {
        userMessage = serverMessage || 'A project with this title already exists. Please use a unique title.';
      } else if (status === 400 && serverMessage) {
        userMessage = serverMessage;
      } else if (!err.response) {
        userMessage = 'Network error: Could not reach the server. Please check your connection.';
      } else {
        userMessage = serverMessage || `Server error (${status ?? 'unknown'}). Please try again.`;
      }

      setError(userMessage);
    } finally {
      setLoading(false);
    }
  };

  // ── Helper: get just the filename from a full URL or path ─────────────────
  const getFileName = (urlOrPath: string): string => {
    if (!urlOrPath) return '';
    try {
      return decodeURIComponent(new URL(urlOrPath).pathname.split('/').pop() || urlOrPath.split('/').pop() || urlOrPath);
    } catch {
      return urlOrPath.split('/').pop() || urlOrPath;
    }
  };

  // The thumbnail to DISPLAY in the form (new preview > existing url)
  const displayThumbnail = thumbnailPreview || existingThumbnail;

  return (
    <>
      <div className="fixed inset-0 z-50 flex justify-end bg-gray-900/50 backdrop-blur-sm">
        <div className="w-full max-w-2xl bg-white dark:bg-gray-950 h-full flex flex-col shadow-2xl overflow-hidden">

          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {project ? 'Edit Project' : 'Create New Project'}
            </h2>
            <button onClick={onClose} className="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* AI Banner */}
          <div className="bg-gradient-to-r from-indigo-900/40 via-purple-900/40 to-slate-900 px-6 py-3 border-b border-indigo-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-indigo-200">AI Project Intelligence Assistant</span>
            </div>
            <button
              type="button"
              onClick={() => setIsAiModalOpen(true)}
              className="px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate with AI</span>
            </button>
          </div>

          {/* Scrollable Form Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {error && (
              <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm font-medium">{error}</span>
              </div>
            )}

            <form id="project-form" onSubmit={handleSubmit} className="space-y-6">

              {/* Basic Details */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Basic Details</h3>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Project Title <span className="text-red-500">*</span></label>
                  <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Short Description <span className="text-red-500">*</span></label>
                  <input required type="text" value={shortDescription} onChange={e => setShortDescription(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Description <span className="text-red-500">*</span></label>
                  <textarea required rows={5} value={description} onChange={e => setDescription(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white"></textarea>
                </div>
              </div>

              {/* Pricing & Categorization */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price ($) <span className="text-red-500">*</span></label>
                  <input required type="number" min="0" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Discount Price ($)</label>
                  <input type="number" min="0" step="0.01" value={discountPrice} onChange={e => setDiscountPrice(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white" />
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category <span className="text-red-500">*</span></label>
                  <select required value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white">
                    <option value="" disabled>Select a category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Technologies (comma separated) <span className="text-red-500">*</span></label>
                  <input required type="text" value={technologies} onChange={e => setTechnologies(e.target.value)} placeholder="React, Node.js, MongoDB" className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white" />
                </div>
              </div>

              {/* ── Media & Files ────────────────────────────────────────────── */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Media & Files</h3>

                {/* THUMBNAIL */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Thumbnail Image
                  </label>

                  {/* Existing thumbnail preview */}
                  {displayThumbnail && (
                    <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                      <img
                        src={displayThumbnail}
                        alt="Current thumbnail"
                        className="w-14 h-14 rounded-lg object-cover border border-emerald-200 dark:border-emerald-700"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          {newThumbnailFile ? 'New thumbnail selected' : 'Current thumbnail'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                          {newThumbnailFile ? newThumbnailFile.name : getFileName(existingThumbnail)}
                        </p>
                      </div>
                      {existingThumbnail && !newThumbnailFile && (
                        <a href={existingThumbnail} target="_blank" rel="noreferrer" className="text-emerald-600 hover:text-emerald-700">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      {newThumbnailFile && (
                        <button
                          type="button"
                          onClick={() => setNewThumbnailFile(null)}
                          className="text-rose-500 hover:text-rose-700"
                          title="Cancel new thumbnail"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Upload area */}
                  <label className="block border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-4 text-center bg-gray-50 dark:bg-gray-800/50 cursor-pointer hover:border-blue-400 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setNewThumbnailFile(e.target.files?.[0] || null)}
                    />
                    <div className="flex flex-col items-center justify-center space-y-1">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                        {displayThumbnail ? 'Replace thumbnail' : 'Upload thumbnail'}
                      </p>
                      <p className="text-xs text-gray-400">JPG, PNG, WebP</p>
                    </div>
                  </label>
                </div>

                {/* ZIP / SOURCE CODE */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Project Source Code (ZIP)
                  </label>

                  {/* Existing ZIP info */}
                  {(existingZipFile || newZipFile) && (
                    <div className="flex items-center gap-3 p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl">
                      <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                        <FileArchive className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-purple-700 dark:text-purple-400 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          {newZipFile ? 'New file selected' : 'Source code uploaded'}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                          {newZipFile ? newZipFile.name : getFileName(existingZipFile)}
                        </p>
                      </div>
                      {existingZipFile && !newZipFile && (
                        <a href={existingZipFile} target="_blank" rel="noreferrer" className="text-purple-600 hover:text-purple-700" title="View/Download current ZIP">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      {newZipFile && (
                        <button
                          type="button"
                          onClick={() => setNewZipFile(null)}
                          className="text-rose-500 hover:text-rose-700"
                          title="Cancel new ZIP"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* Upload area */}
                  <label className="block border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-4 text-center bg-gray-50 dark:bg-gray-800/50 cursor-pointer hover:border-purple-400 transition-colors">
                    <input
                      type="file"
                      accept=".zip,.rar,.7z"
                      className="hidden"
                      onChange={(e) => setNewZipFile(e.target.files?.[0] || null)}
                    />
                    <div className="flex flex-col items-center justify-center space-y-1">
                      <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-full flex items-center justify-center">
                        <FileArchive className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                        {existingZipFile || newZipFile ? 'Replace ZIP file' : 'Upload ZIP file'}
                      </p>
                      <p className="text-xs text-gray-400">ZIP, RAR, 7Z</p>
                    </div>
                  </label>
                </div>

                {/* GALLERY IMAGES */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Gallery Images
                  </label>

                  {/* Show existing gallery */}
                  {existingImages.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                        {existingImages.length} existing image{existingImages.length !== 1 ? 's' : ''}
                        {newGalleryFiles && newGalleryFiles.length > 0 ? ` — will be replaced by ${newGalleryFiles.length} new file${newGalleryFiles.length !== 1 ? 's' : ''}` : ' (preserved)'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {existingImages.map((imgUrl, idx) => (
                          <div key={idx} className="relative group">
                            <img
                              src={imgUrl}
                              alt={`Gallery ${idx + 1}`}
                              className="w-16 h-16 rounded-lg object-cover border border-gray-200 dark:border-gray-700"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                            <a
                              href={imgUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 rounded-lg flex items-center justify-center transition-opacity"
                            >
                              <ExternalLink className="w-4 h-4 text-white" />
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Upload area */}
                  <label className="block border border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-4 text-center bg-gray-50 dark:bg-gray-800/50 cursor-pointer hover:border-emerald-400 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => setNewGalleryFiles(e.target.files)}
                    />
                    <div className="flex flex-col items-center justify-center space-y-1">
                      <div className="w-8 h-8 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center">
                        <Upload className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-medium text-gray-600 dark:text-gray-300">
                        {newGalleryFiles && newGalleryFiles.length > 0
                          ? `${newGalleryFiles.length} new file${newGalleryFiles.length !== 1 ? 's' : ''} selected`
                          : existingImages.length > 0 ? 'Add/replace gallery images' : 'Upload gallery images'}
                      </p>
                      <p className="text-xs text-gray-400">Select multiple JPG, PNG, WebP files</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Settings & SEO */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">SEO & Settings</h3>

                <div className="flex gap-6 items-center bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
                  <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <input type="checkbox" checked={status === 'Published'} onChange={(e) => setStatus(e.target.checked ? 'Published' : 'Draft')} className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                    Publish Project
                  </label>
                  <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500" />
                    Featured
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SEO Title</label>
                  <input type="text" value={seoTitle} onChange={e => setSeoTitle(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SEO Description</label>
                  <textarea rows={2} value={seoDescription} onChange={e => setSeoDescription(e.target.value)} className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-gray-900 dark:text-white"></textarea>
                </div>
              </div>

            </form>
          </div>

          {/* Footer Actions */}
          <div className="border-t border-gray-200 dark:border-gray-800 p-6 flex justify-end gap-3 bg-gray-50 dark:bg-gray-900/50">
            <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-xl transition-colors">
              Cancel
            </button>
            <button type="submit" form="project-form" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-sm shadow-blue-500/20">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {project ? 'Save Changes' : 'Create Project'}
            </button>
          </div>

        </div>
      </div>

      {/* AI Assistant Modal */}
      <AiProjectModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        initialTitle={title}
        initialCategory={categories.find((c) => c._id === categoryId)?.name || ''}
        initialTechnologies={technologies.split(',').map((t: string) => t.trim()).filter(Boolean)}
        onApplyPackage={handleApplyAiPackage}
      />
    </>
  );
};
