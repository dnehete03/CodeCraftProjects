import { useState } from "react";
import { useForm as useRHF } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  Code2,
} from "lucide-react";

import { AuthAPI } from "../../api/auth.api";
import { useAuth } from "../../contexts/AuthContext";
import PageTransition from "../../components/layout/PageTransition";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useRHF<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      rememberMe: false,
    },
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      setError(null);
      const response = await AuthAPI.login(data);

      if (!response.success) {
        throw new Error(response.message || "Login failed");
      }

      const user = response.user;
      if (!user) {
        throw new Error("User data missing");
      }

      if (user.role !== "Student") {
        setError("This account is not a Student account. Please use the Admin Login page.");
        return;
      }

      login(user);
      const searchParams = new URLSearchParams(location.search);
      const redirectParam = searchParams.get('redirect');
      const fromState = (location.state as any)?.from;
      const targetFromState = fromState ? `${fromState.pathname || ''}${fromState.search || ''}` : null;
      const fromPath = redirectParam || targetFromState || "/student/dashboard";
      navigate(fromPath, { replace: true });
    } catch (err: any) {
      console.error("LOGIN ERROR", err.response?.data || err.message);
      setError(
        err.response?.data?.message || err.message || "Invalid credentials. Please try again."
      );
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-8 relative">
        <div className="w-full max-w-md relative z-10 my-auto">
          {/* Card */}
          <div className="bg-[#FFFCF8] border border-[#DDD7CE] rounded-2xl p-8 md:p-10 shadow-[0_8px_30px_rgba(0,0,0,0.04)] text-[#1A1D1A]">
            
            {/* Logo and Brand Header */}
            <div className="text-center flex flex-col items-center mb-6">
              <Link to="/" className="inline-flex items-center gap-2 group mb-4">
                <div className="w-10 h-10 rounded-lg bg-[#243B36] flex items-center justify-center text-[#F7F4EF] border border-[#344E48] shadow-xs group-hover:scale-105 transition-transform">
                  <Code2 className="w-5 h-5 text-[#C87941]" />
                </div>
                <span className="font-serif text-2xl font-normal text-[#1A1D1A]">
                  CodeCraft<span className="text-[#C87941] italic font-serif ml-1">Projects</span>
                </span>
              </Link>
              
              <span className="px-3 py-0.5 rounded-full text-[11px] font-medium bg-[#EAE4D9] text-[#243B36] border border-[#DDD7CE] mb-2 inline-block">
                Student Account
              </span>
              
              <h1 className="font-serif text-2xl md:text-3xl font-medium text-[#1A1D1A] mb-1">
                Welcome Back
              </h1>
              <p className="text-xs text-[#6B6F68]">
                Sign in to access your purchased projects, docs & viva kit
              </p>
            </div>

            {/* Error state */}
            {error && (
              <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#243B36] uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A918A]" />
                  <input
                    type="email"
                    placeholder="student@university.edu"
                    {...register("email")}
                    className={`w-full pl-10 pr-4 py-2.5 bg-[#F7F4EF] border rounded-lg outline-none transition-all text-xs text-[#1A1D1A] placeholder-[#8A918A] ${
                      errors.email
                        ? "border-rose-400 focus:ring-1 focus:ring-rose-400"
                        : "border-[#DDD7CE] focus:border-[#243B36]"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-[#243B36] uppercase tracking-wider">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-[#C87941] hover:text-[#B56A35] transition-colors"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A918A]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    {...register("password")}
                    className={`w-full pl-10 pr-11 py-2.5 bg-[#F7F4EF] border rounded-lg outline-none transition-all text-xs text-[#1A1D1A] placeholder-[#8A918A] ${
                      errors.password
                        ? "border-rose-400 focus:ring-1 focus:ring-rose-400"
                        : "border-[#DDD7CE] focus:border-[#243B36]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8A918A] hover:text-[#1A1D1A] transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-[#6B6F68] hover:text-[#1A1D1A]">
                  <input
                    type="checkbox"
                    {...register("rememberMe")}
                    className="w-3.5 h-3.5 rounded border-[#DDD7CE] text-[#243B36] focus:ring-[#243B36] accent-[#243B36]"
                  />
                  Remember me on this browser
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 mt-2 rounded-lg bg-[#243B36] hover:bg-[#1A2E2A] text-[#F7F4EF] font-medium text-xs shadow-xs transition-all flex items-center justify-center gap-2 disabled:opacity-75 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#C87941]" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={16} className="text-[#C87941]" />
                  </>
                )}
              </button>
            </form>

            {/* Bottom Register Prompt */}
            <p className="text-center mt-6 text-xs text-[#6B6F68]">
              Don't have an account yet?{" "}
              <Link
                to="/student/register"
                className="text-[#C87941] hover:text-[#B56A35] font-semibold transition-colors"
              >
                Register as Student
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}