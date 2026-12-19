import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, Loader2, KeyRound } from 'lucide-react';
import { AuthAPI } from '../../api/auth.api';
import { useAuth } from '../../contexts/AuthContext';
import PageTransition from '../../components/layout/PageTransition';
import GuestLoginBackground from '../../components/auth/GuestLoginBackground';

const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword() {
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordForm) => {
    try {
      setError(null);
      await AuthAPI.forgotPassword(data.email);
      // Navigate to Reset Password page, passing the email via state
      navigate('/reset-password', { state: { email: data.email } });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send reset email. Please try again.');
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
              Forgot Password?
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
              No worries, we'll send you reset instructions.
            </p>

            {error && (
              <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-sm rounded-xl text-left">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 text-left">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="student@college.edu"
                    className={`w-full pl-10 pr-4 py-3 bg-white/50 dark:bg-gray-800/50 border rounded-xl outline-none transition-all ${
                      errors.email 
                        ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20' 
                        : 'border-gray-200 dark:border-gray-700 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20'
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-rose-500 mt-1">{errors.email.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-xl transition-colors disabled:opacity-70"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Reset Password <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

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
