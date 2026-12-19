import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { MailCheck, Loader2, ArrowRight } from 'lucide-react';
import { AuthAPI } from '../../api/auth.api';
import PageTransition from '../../components/layout/PageTransition';
import GuestLoginBackground from '../../components/auth/GuestLoginBackground';
import OTPInput from '../../components/auth/OTPInput';

const verifyEmailSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'OTP must be exactly 6 digits'),
});

type VerifyEmailForm = z.infer<typeof verifyEmailSchema>;

export default function VerifyOTP() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [resending, setResending] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const emailFromState = location.state?.email || '';

  useEffect(() => {
    if (!emailFromState) {
      navigate('/register');
    }
  }, [emailFromState, navigate]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<VerifyEmailForm>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: emailFromState,
      otp: '',
    }
  });

  const otpValue = watch('otp') || '';

  const onSubmit = async (data: VerifyEmailForm) => {
    try {
      setError(null);
      await AuthAPI.verifyEmail(data);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to verify email. Please check your OTP.');
    }
  };

  const handleResend = async () => {
    try {
      setResending(true);
      setError(null);
      await AuthAPI.sendOtp(emailFromState);
      alert('A new OTP has been sent to your email.');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    } finally {
      setResending(false);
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
            
            <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-6">
              <MailCheck className="w-8 h-8 text-emerald-500" />
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Check your email
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-8">
              We've sent a 6-digit OTP to <strong className="text-gray-900 dark:text-white">{emailFromState}</strong>
            </p>

            {error && (
              <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-sm rounded-xl text-left">
                {error}
              </div>
            )}

            {success ? (
              <div className="p-6 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl mb-6">
                <p className="text-emerald-700 dark:text-emerald-400 font-medium">
                  Email verified successfully! Redirecting to login...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 text-left">
                {/* OTP Field */}
                <div className="space-y-1.5">
                  <OTPInput
                    value={otpValue}
                    onChange={(val) => setValue('otp', val, { shouldValidate: true })}
                    error={!!errors.otp}
                    disabled={isSubmitting}
                  />
                  {errors.otp && (
                    <p className="text-xs text-rose-500 mt-1 text-center">{errors.otp.message}</p>
                  )}
                </div>

                <input type="hidden" {...register('email')} />

                <button
                  type="submit"
                  disabled={isSubmitting || otpValue.length !== 6}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Verify Email <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="mt-8">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Didn't receive the email?{' '}
                <button 
                  onClick={handleResend}
                  disabled={resending}
                  className="font-semibold text-primary-600 dark:text-primary-400 hover:underline disabled:opacity-50"
                >
                  {resending ? 'Sending...' : 'Click to resend'}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
