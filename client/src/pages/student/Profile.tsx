import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User, Mail, Phone, School, BookOpen, GitBranch, Calendar,
  Link2, ExternalLink, Globe, Edit3, Camera, X, Check, Plus,
  ShoppingBag, Heart, Download, Package, ShieldCheck, Loader2, Trash2, MapPin
} from 'lucide-react';
import { StudentProfileAPI, type StudentProfile as ProfileType, type UpdateProfilePayload } from '../../api/studentProfile.api';
import { StudentPortalAPI } from '../../api/studentPortal.api';
import { useAuth } from '../../contexts/AuthContext';
import { getImageUrl } from '../../utils/imageUrl';

export default function Profile() {
  const { checkAuth } = useAuth();
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [imageLoadError, setImageLoadError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States for profile photo preview before upload
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Stats
  const [stats, setStats] = useState({ purchases: 0, wishlist: 0, orders: 0, downloads: 0 });

  // Edit form state
  const [form, setForm] = useState<UpdateProfilePayload>({});
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    fetchProfile();
    fetchStats();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await StudentProfileAPI.getProfile();
      setProfile(res.data);
      setImageLoadError(false);
      setForm({
        fullName: res.data.fullName || '',
        phone: res.data.phone || '',
        college: res.data.college || '',
        course: res.data.course || '',
        branch: res.data.branch || '',
        semester: res.data.semester || '',
        university: res.data.university || '',
        year: res.data.year || '',
        address: res.data.address || '',
        profileImage: res.data.profileImage || '',
        bio: res.data.bio || '',
        github: res.data.github || '',
        linkedin: res.data.linkedin || '',
        portfolio: res.data.portfolio || '',
        skills: res.data.skills || [],
      });
    } catch {
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const [wishlistRes, purchasesRes] = await Promise.all([
        StudentPortalAPI.getWishlist().catch(() => ({ data: { projects: [] } })),
        StudentPortalAPI.getPurchases().catch(() => ({ count: 0, data: [] })),
      ]);
      setStats({
        purchases: purchasesRes?.data?.length || 0,
        wishlist: (wishlistRes as any)?.data?.projects?.length || 0,
        orders: purchasesRes?.data?.length || 0,
        downloads: purchasesRes?.data?.length || 0,
      });
    } catch { /* silent */ }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      const res = await StudentProfileAPI.updateProfile(form);
      setProfile(res.data);
      setEditing(false);
      setSuccessMsg('Profile updated successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
      checkAuth();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate size (5 MB = 5242880 bytes)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size exceeds the 5 MB limit.');
      return;
    }

    // Validate type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setError('Unsupported image format. Allowed formats: JPG, JPEG, PNG, WEBP.');
      return;
    }

    setError('');
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleConfirmUpload = async () => {
    if (!selectedFile) return;
    try {
      setAvatarUploading(true);
      setError('');
      const res = await StudentProfileAPI.uploadProfilePhoto(selectedFile);
      const newPhoto = res.profileImage || res.avatar || (res.data as any)?.avatar;
      
      // Immediately reflect new photo in profile state
      setProfile((prev) => prev ? { ...prev, profileImage: newPhoto, avatar: newPhoto } : prev);
      setImageLoadError(false);
      setSuccessMsg('Profile picture updated successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
      handleCancelPreview();
      // Synchronize with AuthContext so dashboard and navbar update immediately
      await checkAuth();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to upload profile photo');
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleCancelPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = async () => {
    if (!window.confirm('Are you sure you want to remove your profile photo?')) return;
    try {
      setAvatarUploading(true);
      setError('');
      await StudentProfileAPI.deleteProfilePhoto();
      setProfile((prev) => prev ? { ...prev, profileImage: '', avatar: '' } : prev);
      setImageLoadError(false);
      setSuccessMsg('Profile photo removed successfully');
      setTimeout(() => setSuccessMsg(''), 3000);
      await checkAuth();
    } catch {
      setError('Failed to remove profile photo');
    } finally {
      setAvatarUploading(false);
    }
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !(form.skills || []).includes(trimmed)) {
      setForm((prev) => ({ ...prev, skills: [...(prev.skills || []), trimmed] }));
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setForm((prev) => ({ ...prev, skills: (prev.skills || []).filter((s) => s !== skill) }));
  };

  const getInitials = (name?: string) => {
    if (!name) return 'ST';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const profileCompletion = (() => {
    if (!profile) return 0;
    const fields = ['fullName', 'phone', 'college', 'course', 'branch', 'semester', 'bio', 'github', 'linkedin', 'portfolio'];
    const filled = fields.filter((f) => !!(profile as any)[f]).length;
    const hasSkills = (profile.skills?.length || 0) > 0 ? 1 : 0;
    const hasAvatar = (profile.profileImage || profile.avatar) && !profile.avatar?.includes('ui-avatars.com') ? 1 : 0;
    return Math.round(((filled + hasSkills + hasAvatar) / (fields.length + 2)) * 100);
  })();

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6 animate-pulse">
        <div className="h-44 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
        <p className="text-red-500 text-base font-semibold">{error || 'Profile not found'}</p>
        <button 
          type="button"
          onClick={fetchProfile}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  const resolvedPhoto = getImageUrl(profile.profileImage || profile.avatar);
  const currentPhotoSrc = previewUrl || resolvedPhoto;
  const showPhoto = currentPhotoSrc && !imageLoadError && !currentPhotoSrc.includes('ui-avatars.com');

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-slate-50/50 dark:bg-slate-950/50 min-h-screen">
      {/* Toast Notifications */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium"
          >
            <Check className="w-4 h-4" /> {successMsg}
          </motion.div>
        )}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-rose-600 text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium"
          >
            <X className="w-4 h-4" /> {error}
            <button onClick={() => setError('')} className="ml-2 hover:opacity-80"><X className="w-4 h-4" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clean SaaS Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm rounded-2xl overflow-hidden"
      >
        {/* Subtle accent line */}
        <div className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500" />

        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            
            {/* Left: Avatar & Basic Info */}
            <div className="flex items-center gap-5 sm:gap-6">
              
              {/* Profile Image / Initials Avatar */}
              <div className="relative group shrink-0">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] lg:w-[100px] lg:h-[100px] rounded-full border-2 border-slate-200 dark:border-slate-700 shadow-sm relative overflow-hidden bg-slate-100 dark:bg-slate-800 transition-transform duration-200 hover:scale-105 cursor-pointer flex items-center justify-center"
                >
                  {avatarUploading ? (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                    </div>
                  ) : showPhoto ? (
                    <img 
                      key={currentPhotoSrc}
                      src={currentPhotoSrc} 
                      alt={profile.fullName} 
                      onError={() => setImageLoadError(true)}
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-bold text-xl sm:text-2xl lg:text-3xl flex items-center justify-center select-none">
                      {getInitials(profile.fullName)}
                    </div>
                  )}

                  {/* Camera Hover Overlay */}
                  {!avatarUploading && (
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-0.5 text-white">
                      <Camera className="w-5 h-5 sm:w-6 sm:h-6" />
                      <span className="text-[10px] font-semibold uppercase tracking-wider">Upload</span>
                    </div>
                  )}
                </div>

                <input 
                  ref={fileInputRef} 
                  type="file" 
                  accept="image/jpeg,image/jpg,image/png,image/webp" 
                  onChange={handlePhotoSelect} 
                  className="hidden" 
                />
              </div>

              {/* Student Header Details */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-slate-900 dark:text-white tracking-tight">
                    {profile.fullName}
                  </h1>
                  {profile.emailVerified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-slate-400" />
                    {profile.email}
                  </span>

                  {profile.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-4 h-4 text-slate-400" />
                      {profile.phone}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 pt-0.5 text-xs text-slate-400 dark:text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Member since {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'recently'}
                  </span>
                  {showPhoto && (
                    <button 
                      type="button" 
                      onClick={handleRemovePhoto} 
                      className="hover:text-rose-500 transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove Photo
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Action Button */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => setEditing(!editing)}
                className="border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-medium text-sm rounded-xl px-4 py-2 flex items-center gap-2 transition-all shadow-sm cursor-pointer"
              >
                <Edit3 className="w-4 h-4 text-slate-500" />
                {editing ? 'Cancel Editing' : 'Edit Profile'}
              </button>
            </div>
          </div>

          {/* Pending Photo Upload Action Bar */}
          {previewUrl && (
            <div className="mt-5 p-3.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 rounded-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img src={previewUrl} alt="Preview" className="w-9 h-9 rounded-full object-cover border border-blue-300" />
                <span className="text-xs font-semibold text-blue-900 dark:text-blue-200">
                  New profile photo selected. Ready to save?
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={handleConfirmUpload}
                  disabled={avatarUploading}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                >
                  {avatarUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  Confirm Upload
                </button>
                <button 
                  type="button"
                  onClick={handleCancelPreview}
                  disabled={avatarUploading}
                  className="px-3.5 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Thin Profile Completion Bar */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/80">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Profile Completion</span>
              <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{profileCompletion}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${profileCompletion}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="h-full bg-blue-600 rounded-full"
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Purchased Projects', value: stats.purchases, icon: ShoppingBag, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/40' },
          { label: 'Saved Wishlist', value: stats.wishlist, icon: Heart, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/40' },
          { label: 'Total Orders', value: stats.orders, icon: Package, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40' },
          { label: 'Downloads', value: stats.downloads, icon: Download, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm rounded-2xl p-4 sm:p-5 flex items-center gap-4"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center shrink-0`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-none mb-1">{stat.value}</p>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Details / Edit Form Card */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm rounded-2xl p-6 sm:p-8"
      >
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
          <User className="w-4 h-4 text-blue-600" /> Personal Details
        </h2>

        {editing ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { label: 'Full Name', key: 'fullName', icon: User, type: 'text' },
                { label: 'Phone', key: 'phone', icon: Phone, type: 'tel' },
                { label: 'College', key: 'college', icon: School, type: 'text' },
                { label: 'University', key: 'university', icon: School, type: 'text' },
                { label: 'Course', key: 'course', icon: BookOpen, type: 'text' },
                { label: 'Branch', key: 'branch', icon: GitBranch, type: 'text' },
                { label: 'Semester', key: 'semester', icon: Calendar, type: 'text' },
                { label: 'Year', key: 'year', icon: Calendar, type: 'text' },
                { label: 'Address', key: 'address', icon: MapPin, type: 'text' },
                { label: 'GitHub URL', key: 'github', icon: Link2, type: 'url', placeholder: 'https://github.com/username' },
                { label: 'LinkedIn URL', key: 'linkedin', icon: Link2, type: 'url', placeholder: 'https://linkedin.com/in/username' },
                { label: 'Portfolio URL', key: 'portfolio', icon: Globe, type: 'url', placeholder: 'https://yoursite.com' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">{field.label}</label>
                  <div className="relative">
                    <field.icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type={field.type}
                      value={(form as any)[field.key] || ''}
                      onChange={(e) => setForm((p) => ({ ...p, [field.key]: e.target.value }))}
                      placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Bio */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Bio</label>
              <textarea
                value={form.bio || ''}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Tell us about yourself..."
                rows={3}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none"
              />
            </div>

            {/* Skills */}
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">Skills</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {(form.skills || []).map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/60 rounded-lg text-xs font-medium"
                  >
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-rose-500 transition">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="Add a skill (e.g. React, Python)..."
                  className="flex-1 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <button 
                  type="button" 
                  onClick={addSkill} 
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </div>

            {/* Save Buttons */}
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button 
                type="button" 
                onClick={() => setEditing(false)} 
                className="px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-sm font-semibold transition cursor-pointer shadow-sm"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        ) : (
          /* View Mode */
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
              {[
                { label: 'Full Name', value: profile.fullName, icon: User },
                { label: 'Email', value: profile.email, icon: Mail },
                { label: 'Phone', value: profile.phone, icon: Phone },
                { label: 'College', value: profile.college, icon: School },
                { label: 'University', value: profile.university, icon: School },
                { label: 'Course', value: profile.course, icon: BookOpen },
                { label: 'Branch', value: profile.branch, icon: GitBranch },
                { label: 'Semester', value: profile.semester, icon: Calendar },
                { label: 'Year', value: profile.year, icon: Calendar },
                { label: 'Address', value: profile.address, icon: MapPin },
                { label: 'Member Since', value: profile.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '-', icon: Calendar },
              ].map((item) => (
                <div key={item.label} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                    <item.icon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-400 dark:text-slate-500">{item.label}</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      {item.value || <span className="text-slate-400 font-normal italic">Not specified</span>}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Bio */}
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Bio</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {profile.bio || <span className="italic text-slate-400">No bio added yet. Click "Edit Profile" to add details.</span>}
              </p>
            </div>

            {/* Social Links */}
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Social Profiles</h3>
              <div className="flex flex-wrap gap-3">
                {profile.github && (
                  <a 
                    href={profile.github} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-slate-900 dark:bg-slate-800 text-white rounded-lg text-xs font-medium hover:bg-slate-800 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> GitHub
                  </a>
                )}
                {profile.linkedin && (
                  <a 
                    href={profile.linkedin} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                  </a>
                )}
                {profile.portfolio && (
                  <a 
                    href={profile.portfolio} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700 transition"
                  >
                    <Globe className="w-3.5 h-3.5" /> Portfolio
                  </a>
                )}
                {!profile.github && !profile.linkedin && !profile.portfolio && (
                  <p className="text-xs italic text-slate-400">No social profiles linked yet.</p>
                )}
              </div>
            </div>

            {/* Skills */}
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Skills & Expertise</h3>
              {(profile.skills?.length || 0) > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {profile.skills!.map((skill) => (
                    <span 
                      key={skill} 
                      className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700 rounded-lg text-xs font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs italic text-slate-400">No skills added yet.</p>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
