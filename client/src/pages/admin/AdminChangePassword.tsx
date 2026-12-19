import { useState } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck, Save, KeyRound } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { AdminProfileAPI } from '../../api/adminProfile.api';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminChangePassword() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Password validation checks
  const checks = {
    length: form.newPassword.length >= 8,
    uppercase: /[A-Z]/.test(form.newPassword),
    lowercase: /[a-z]/.test(form.newPassword),
    number: /[0-9]/.test(form.newPassword),
    special: /[^A-Za-z0-9]/.test(form.newPassword)
  };

  const isPasswordValid = Object.values(checks).every(Boolean);
  const passwordsMatch = form.newPassword === form.confirmPassword && form.newPassword.length > 0;
  
  // Calculate strength percentage
  const strengthScore = Object.values(checks).filter(Boolean).length;
  const strengthPercent = (strengthScore / 5) * 100;
  const strengthColor = 
    strengthScore <= 2 ? 'bg-red-500' : 
    strengthScore <= 4 ? 'bg-yellow-500' : 'bg-emerald-500';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) {
      return toast.error('Please fulfill all password requirements');
    }
    if (!passwordsMatch) {
      return toast.error('New passwords do not match');
    }

    setSaving(true);
    try {
      const res = await AdminProfileAPI.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword
      });
      if (res.success) {
        toast.success('Password changed successfully. Please log in again.');
        await logout();
        navigate('/admin/login');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <KeyRound className="w-6 h-6 text-primary-500" />
          Change Password
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Ensure your account is using a long, random password to stay secure.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm space-y-6">
        
        {/* Current Password */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Current Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type={showCurrent ? "text" : "password"} 
              name="currentPassword" 
              value={form.currentPassword} 
              onChange={handleChange} 
              required
              placeholder="Enter current password"
              className="w-full pl-10 pr-12 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
            <button 
              type="button" 
              onClick={() => setShowCurrent(!showCurrent)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {showCurrent ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
            </button>
          </div>
        </div>

        <hr className="border-gray-200 dark:border-gray-700" />

        {/* New Password */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">New Password</label>
          <div className="relative">
            <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type={showNew ? "text" : "password"} 
              name="newPassword" 
              value={form.newPassword} 
              onChange={handleChange} 
              required
              placeholder="Create new password"
              className="w-full pl-10 pr-12 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all"
            />
            <button 
              type="button" 
              onClick={() => setShowNew(!showNew)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {showNew ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
            </button>
          </div>
          
          {/* Strength Meter */}
          {form.newPassword.length > 0 && (
            <div className="pt-2 space-y-2">
              <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-300 ${strengthColor}`} style={{ width: `${strengthPercent}%` }}></div>
              </div>
              <p className={`text-xs font-medium ${strengthScore === 5 ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
                {strengthScore <= 2 ? 'Weak password' : strengthScore <= 4 ? 'Good password' : 'Strong password'}
              </p>
            </div>
          )}

          {/* Validation Checks */}
          <div className="grid grid-cols-2 gap-2 pt-3">
            <div className={`flex items-center gap-2 text-xs font-medium ${checks.length ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${checks.length ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
              At least 8 characters
            </div>
            <div className={`flex items-center gap-2 text-xs font-medium ${checks.uppercase ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${checks.uppercase ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
              One uppercase letter
            </div>
            <div className={`flex items-center gap-2 text-xs font-medium ${checks.lowercase ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${checks.lowercase ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
              One lowercase letter
            </div>
            <div className={`flex items-center gap-2 text-xs font-medium ${checks.number ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${checks.number ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
              One number
            </div>
            <div className={`flex items-center gap-2 text-xs font-medium ${checks.special ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-500 dark:text-gray-400'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${checks.special ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`}></div>
              One special character
            </div>
          </div>
        </div>

        {/* Confirm Password */}
        <div className="space-y-1.5 pt-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Confirm New Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type={showConfirm ? "text" : "password"} 
              name="confirmPassword" 
              value={form.confirmPassword} 
              onChange={handleChange} 
              required
              placeholder="Confirm new password"
              className={`w-full pl-10 pr-12 py-2.5 bg-gray-50 dark:bg-gray-900 border rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none transition-all ${
                form.confirmPassword.length > 0 && !passwordsMatch 
                  ? 'border-red-300 focus:ring-red-500 dark:border-red-900/50' 
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            />
            <button 
              type="button" 
              onClick={() => setShowConfirm(!showConfirm)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              {showConfirm ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
            </button>
          </div>
          {form.confirmPassword.length > 0 && !passwordsMatch && (
            <p className="text-xs text-red-500 font-medium">Passwords do not match</p>
          )}
        </div>

        <div className="pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
          <button 
            type="submit"
            disabled={saving || !isPasswordValid || !passwordsMatch}
            className="px-6 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium transition-colors disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-primary-500/25"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/>
            ) : <Save className="w-4 h-4" />}
            {saving ? 'Updating...' : 'Update Password'}
          </button>
        </div>

      </form>
    </div>
  );
}
