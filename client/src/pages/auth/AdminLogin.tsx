import { useState, useEffect } from "react";
import { useForm as useRHF } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Code2,
} from "lucide-react";
import { api } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import PageTransition from "../../components/layout/PageTransition";
import adminLoginBg from "../../assets/auth/admin-login.webp";

const adminLoginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional(),
});

type AdminLoginForm = z.infer<typeof adminLoginSchema>;

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { login, isAuthenticated, user, logout } = useAuth();

  useEffect(() => {
    // If a student comes to this page, log them out automatically
    if (isAuthenticated && user) {
      if (user.role === "Student") {
        logout();
      } else if (user.role === "Admin" || user.role === "Super Admin") {
        navigate("/admin/dashboard");
      }
    }
  }, [isAuthenticated, user, logout, navigate]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useRHF<AdminLoginForm>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      rememberMe: false,
    },
  });

  const onSubmit = async (data: AdminLoginForm) => {
    try {
      setError(null);
      const response = await api.post("/admin/login", data);

      const user = response.data?.user;
      if (user?.role === "Student") {
        setError("This account is not an Admin account. Please use the Student Login page.");
        return;
      }

      login(user);
      navigate("/admin/dashboard");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "This account is not an Admin account. Please use the Student Login page."
      );
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-8 relative overflow-hidden bg-gray-950">
        {/* Full-screen local WebP background image with deep navy/black SaaS overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={adminLoginBg}
            alt="Admin Login Background"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-[3px]" />
          <div className="absolute inset-0 bg-radial-vignette opacity-80 pointer-events-none" />
        </div>

        {/* Center Admin Login Card Container */}
        <div className="w-full max-w-md relative z-10 my-auto">
          {/* Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 md:p-10 shadow-2xl text-white">
            
            {/* Logo and Administrator Portal Brand Header */}
            <div className="text-center flex flex-col items-center mb-6">
              <Link to="/" className="inline-flex items-center gap-2 group mb-4">
                <div className="w-11 h-11 rounded-xl bg-slate-900 flex items-center justify-center text-white border border-slate-800 shadow-sm group-hover:scale-105 transition-transform">
                  <Code2 className="w-6 h-6 text-blue-500" />
                </div>
                <span className="text-2xl font-extrabold tracking-tight text-white font-sans">
                  CodeCraft<span className="text-blue-500 font-semibold tracking-wide ml-0.5">Projects</span>
                </span>
              </Link>

              <div className="w-12 h-12 bg-blue-500/10 border border-blue-500/20 rounded-xl flex items-center justify-center mb-3 text-blue-400 shadow-inner">
                <ShieldCheck className="w-6 h-6" />
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-white mb-1 tracking-tight">
                Administrator Portal
              </h1>
              <p className="text-sm text-gray-400">
                Authorized personnel only
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mb-6 p-3.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-xl text-center font-medium">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Administrator Email */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-300">
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    {...register("email")}
                    placeholder="admin@codecraft.com"
                    className={`w-full pl-10 pr-4 py-3 bg-gray-950/70 text-white border rounded-xl outline-none transition-all text-sm placeholder-gray-500 ${
                      errors.email
                        ? "border-rose-500/60 focus:ring-2 focus:ring-rose-500/30"
                        : "border-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-rose-400 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-300">
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="••••••••"
                    className={`w-full pl-10 pr-12 py-3 bg-gray-950/70 text-white border rounded-xl outline-none transition-all text-sm placeholder-gray-500 ${
                      errors.password
                        ? "border-rose-500/60 focus:ring-2 focus:ring-rose-500/30"
                        : "border-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-rose-400 mt-1">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Remember Me */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-400 hover:text-gray-300">
                  <input
                    type="checkbox"
                    {...register("rememberMe")}
                    className="w-4 h-4 rounded border-gray-700 bg-gray-950 text-blue-600 focus:ring-blue-500 focus:ring-offset-gray-900"
                  />
                  Remember session
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-sm transition-all hover:shadow hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-75 mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Admin Login</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            {/* Note: NO registration or create account link for Admin Login */}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
