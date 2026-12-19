import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Eye, EyeOff, KeyRound, Loader2, ArrowRight, RefreshCw, Mail } from 'lucide-react';
import { AuthAPI } from '../../api/auth.api';
import { useAuth } from '../../contexts/AuthContext';
import PageTransition from '../../components/layout/PageTransition';
import GuestLoginBackground from '../../components/auth/GuestLoginBackground';
import OTPInput from '../../components/auth/OTPInput';

const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'OTP must be exactly 6 digits'),
  newPassword: z
    .string()
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, 'Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character')
    .max(100),
  confirmPassword: z.string()
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export default function ResetPassword() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  
  const [countdown, setCountdown] = useState(0);
  const [resendCount, setResendCount] = useState(0);
  const [resending, setResending] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  
  const emailFromState = location.state?.email || '';

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!emailFromState) {
      navigate('/forgot-password');
    }
  }, [emailFromState, navigate]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: emailFromState,
    }
  });

  const watchPassword = watch("newPassword", "");

  // Simple password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return 0;
    let strength = 0;
    if (pass.length >= 8) strength++;
    if (/[A-Z]/.test(pass)) strength++;
    if (/[a-z]/.test(pass)) strength++;
    if (/\d/.test(pass)) strength++;
    if (/[@$!%*?&]/.test(pass)) strength++;
    return strength; // Max 5
  };

  const strength = getPasswordStrength(watchPassword);
  
  const handleResendOTP = async () => {
    if (resendCount >= 3) {
      setError("Maximum resend attempts reached.");
      return;
    }
    
    try {
      setResending(true);
      setError(null);
      await AuthAPI.forgotPassword(emailFromState);
      setResendCount(prev => prev + 1);
      setCountdown(60);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  const onSubmit = async (data: ResetPasswordForm) => {
    try {
      setError(null);
      await AuthAPI.resetPassword({
        email: data.email,
        otp: data.otp,
        newPassword: data.newPassword
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password. Please try again.');
    }
  };

  return (
    <PageTransition>
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4 py-12 relative overflow-hidden">
        {/* Premium animated background */}
        <GuestLoginBackground />
        
        <div className="w-full max-w-md relative z-10">
          {/* Card */}
          <div className="glass rounded-3xl p-8 md:p-10 border border-gray-200/50 dark:border-gray-700/50 shadow-2xl relative text-center">
            
            <div className="w-16 h-16 rounded-full bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mx-auto mb-6">
              <KeyRound className="w-8 h-8 text-primary-500" />
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Set New Password
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
              We've sent a 6-digit OTP to your email.
            </p>

            {error && (
              <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-sm rounded-xl text-left">
                {error}
              </div>
            )}

            {success ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl mb-6">
                <p className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Password reset successfully! Redirecting to login...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 text-left">
                
                {/* Email Readonly */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      value={emailFromState}
                      readOnly
                      className="w-full pl-10 pr-4 py-3 bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl outline-none text-gray-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* OTP Field */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      6-Digit OTP
                    </label>
                    <button
                      type="button"
                      onClick={handleResendOTP}
                      disabled={countdown > 0 || resendCount >= 3 || resending}
                      className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline disabled:opacity-50 disabled:no-underline flex items-center gap-1"
                    >
                      {resending ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                      {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                    </button>
                  </div>
                  <OTPInput
                    value={watch("otp", "")}
                    onChange={(val) => setValue('otp', val, { shouldValidate: true })}
                    error={!!errors.otp}
                    disabled={isSubmitting}
                  />
                  {errors.otp && (
                    <p className="text-xs text-rose-500 mt-1 text-center">{errors.otp.message}</p>
                  )}
                </div>

                {/* New Password */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      {...register('newPassword')}
                      placeholder="••••••••"
                      className={`w-full pl-10 pr-12 py-3 bg-white/50 dark:bg-gray-800/50 border rounded-xl outline-none transition-all ${
                        errors.newPassword 
                          ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20' 
                          : 'border-gray-200 dark:border-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  
                  {/* Password Strength Indicator */}
                  {watchPassword.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <div
                          key={level}
                          className={`h-1 w-full rounded-full transition-colors ${
                            strength >= level
                              ? strength <= 2
                                ? 'bg-rose-500'
                                : strength <= 4
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                              : 'bg-gray-200 dark:bg-gray-700'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  {errors.newPassword && (
                    <p className="text-xs text-rose-500 mt-1">{errors.newPassword.message}</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      {...register('confirmPassword')}
                      placeholder="••••••••"
                      className={`w-full pl-10 pr-12 py-3 bg-white/50 dark:bg-gray-800/50 border rounded-xl outline-none transition-all ${
                        errors.confirmPassword 
                          ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20' 
                          : 'border-gray-200 dark:border-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs text-rose-500 mt-1">{errors.confirmPassword.message}</p>
                  )}
                </div>

                {/* Hidden email field to submit alongside */}
                <input type="hidden" {...register('email')} />

                <button
                  type="submit"
                  disabled={isSubmitting || watch("otp", "").length !== 6}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Update Password <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="mt-8">
              <Link to="/login" className="text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 flex items-center justify-center gap-1 transition-colors">
                <ArrowRight className="w-4 h-4 rotate-180" /> Back to log in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
