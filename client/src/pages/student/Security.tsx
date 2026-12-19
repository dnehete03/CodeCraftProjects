import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, KeyRound, Eye, EyeOff, Loader2, Check } from 'lucide-react';
import { StudentProfileAPI } from '../../api/studentProfile.api';
import toast from 'react-hot-toast';

export default function Security() {
  const [saving, setSaving] = useState(false);
  
  // Security form
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setSaving(true);
    try {
      await StudentProfileAPI.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      toast.success('Password updated successfully');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setSaving(false);
    }
  };

  const calculateStrength = (password: string) => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (password.match(/[A-Z]/)) strength += 25;
    if (password.match(/[0-9]/)) strength += 25;
    if (password.match(/[^A-Za-z0-9]/)) strength += 25;
    return strength;
  };

  const strength = calculateStrength(pwForm.newPassword);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="glass rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
            <Shield className="w-7 h-7 text-indigo-500" />
          </div>
          <div>
            <h1 className="text-2xl font-serif font-bold text-gray-900 dark:text-white">Security & Password</h1>
            <p className="text-gray-500 mt-1">Manage your password and secure your account.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange} className="max-w-xl space-y-6">
          {/* Current Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Current Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <KeyRound className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type={showPw.current ? "text" : "password"}
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                className="w-full pl-11 pr-12 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white transition-all"
                placeholder="Enter current password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(prev => ({ ...prev, current: !prev.current }))}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPw.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="h-px bg-gray-100 dark:bg-gray-800 my-6" />

          {/* New Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <KeyRound className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type={showPw.new ? "text" : "password"}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm(prev => ({ ...prev, newPassword: e.target.value }))}
                className="w-full pl-11 pr-12 py-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900 dark:text-white transition-all"
                placeholder="Enter new password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(prev => ({ ...prev, new: !prev.new }))}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPw.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            
            {/* Password Strength Indicator */}
            {pwForm.newPassword && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 space-y-2">
                <div className="flex gap-2">
                  {[25, 50, 75, 100].map((level) => (
                    <div key={level} className={`h-2 flex-1 rounded-full transition-colors duration-500 ${
                      strength >= level 
                        ? strength === 100 ? 'bg-emerald-500' : strength >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`} />
                  ))}
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500 font-medium">
                  <div className={`flex items-center gap-1 ${pwForm.newPassword.length >= 8 ? 'text-emerald-500' : ''}`}>
                    <Check className="w-3 h-3" /> 8+ Characters
                  </div>
                  <div className={`flex items-center gap-1 ${/[A-Z]/.test(pwForm.newPassword) && /[0-9]/.test(pwForm.newPassword) ? 'text-emerald-500' : ''}`}>
                    <Check className="w-3 h-3" /> Uppercase & Number
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Confirm New Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <KeyRound className="w-5 h-5 text-gray-400" />
              </div>
              <input
                type={showPw.confirm ? "text" : "password"}
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                className={`w-full pl-11 pr-12 py-3 bg-gray-50 dark:bg-gray-800/50 border rounded-xl focus:ring-2 outline-none text-gray-900 dark:text-white transition-all ${
                  pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword 
                    ? 'border-rose-500 focus:ring-rose-500/20' 
                    : 'border-gray-200 dark:border-gray-700 focus:ring-primary-500 focus:border-primary-500'
                }`}
                placeholder="Confirm new password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPw(prev => ({ ...prev, confirm: !prev.confirm }))}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showPw.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword && (
              <p className="text-rose-500 text-sm mt-2">Passwords do not match</p>
            )}
          </div>

          <div className="pt-4 flex items-center gap-6">
            <button
              type="submit"
              disabled={saving || strength < 50 || pwForm.newPassword !== pwForm.confirmPassword}
              className="px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-semibold rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2"
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Shield className="w-5 h-5" />}
              Update Password
            </button>
            <a href="#" className="text-sm font-semibold text-primary-600 hover:underline">
              Forgot password?
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
