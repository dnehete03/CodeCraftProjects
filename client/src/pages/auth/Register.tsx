import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  GraduationCap,
  ArrowRight,
  Loader2,
  Code2,
} from "lucide-react";
import { AuthAPI } from "../../api/auth.api";
import PageTransition from "../../components/layout/PageTransition";

const registerSchema = z.object({
  fullName: z.string().min(3, "Full name must be at least 3 characters").max(50),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  college: z.string().min(2, "College/University name is required"),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    try {
      setError(null);
      await AuthAPI.register(data);

      navigate("/verify-email", {
        state: { email: data.email },
      });
    } catch (err: any) {
      console.error("Register Error:", err);
      setError(
        err.response?.data?.message ||
          "Registration failed. Please check your inputs and try again."
      );
    }
  };

  return (
    <PageTransition>
      <div className="min-h-screen w-full flex items-center justify-center p-4 md:p-8 relative">
        <div className="w-full max-w-lg relative z-10 my-auto">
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
                Student Registration
              </span>

              <h1 className="font-serif text-2xl md:text-3xl font-medium text-[#1A1D1A] mb-1">
                Create Student Account
              </h1>
              <p className="text-xs text-[#6B6F68]">
                Join students across engineering universities accessing verified academic blueprints
              </p>
            </div>

            {/* Error banner */}
            {error && (
              <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#243B36] uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A918A]" />
                    <input
                      type="text"
                      {...register("fullName")}
                      placeholder="John Doe"
                      className={`w-full pl-9 pr-3 py-2 bg-[#F7F4EF] border rounded-lg outline-none transition-all text-xs text-[#1A1D1A] placeholder-[#8A918A] ${
                        errors.fullName
                          ? "border-rose-400 focus:ring-1 focus:ring-rose-400"
                          : "border-[#DDD7CE] focus:border-[#243B36]"
                      }`}
                    />
                  </div>
                  {errors.fullName && (
                    <p className="text-[11px] text-rose-600 mt-0.5">
                      {errors.fullName.message}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#243B36] uppercase tracking-wider">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A918A]" />
                    <input
                      type="tel"
                      {...register("phone")}
                      placeholder="9876543210"
                      className={`w-full pl-9 pr-3 py-2 bg-[#F7F4EF] border rounded-lg outline-none transition-all text-xs text-[#1A1D1A] placeholder-[#8A918A] ${
                        errors.phone
                          ? "border-rose-400 focus:ring-1 focus:ring-rose-400"
                          : "border-[#DDD7CE] focus:border-[#243B36]"
                      }`}
                    />
                  </div>
                  {errors.phone && (
                    <p className="text-[11px] text-rose-600 mt-0.5">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#243B36] uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A918A]" />
                  <input
                    type="email"
                    {...register("email")}
                    placeholder="student@university.edu"
                    className={`w-full pl-9 pr-3 py-2 bg-[#F7F4EF] border rounded-lg outline-none transition-all text-xs text-[#1A1D1A] placeholder-[#8A918A] ${
                      errors.email
                        ? "border-rose-400 focus:ring-1 focus:ring-rose-400"
                        : "border-[#DDD7CE] focus:border-[#243B36]"
                    }`}
                  />
                </div>
                {errors.email && (
                  <p className="text-[11px] text-rose-600 mt-0.5">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* College */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#243B36] uppercase tracking-wider">
                  College / University
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A918A]" />
                  <input
                    type="text"
                    {...register("college")}
                    placeholder="E.g., National Institute of Technology"
                    className={`w-full pl-9 pr-3 py-2 bg-[#F7F4EF] border rounded-lg outline-none transition-all text-xs text-[#1A1D1A] placeholder-[#8A918A] ${
                      errors.college
                        ? "border-rose-400 focus:ring-1 focus:ring-rose-400"
                        : "border-[#DDD7CE] focus:border-[#243B36]"
                    }`}
                  />
                </div>
                {errors.college && (
                  <p className="text-[11px] text-rose-600 mt-0.5">
                    {errors.college.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="space-y-1 pb-1">
                <label className="text-xs font-medium text-[#243B36] uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8A918A]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    placeholder="••••••••"
                    className={`w-full pl-9 pr-10 py-2 bg-[#F7F4EF] border rounded-lg outline-none transition-all text-xs text-[#1A1D1A] placeholder-[#8A918A] ${
                      errors.password
                        ? "border-rose-400 focus:ring-1 focus:ring-rose-400"
                        : "border-[#DDD7CE] focus:border-[#243B36]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A918A] hover:text-[#1A1D1A] transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-[11px] text-rose-600 mt-0.5">
                    {errors.password.message}
                  </p>
                )}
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
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Create Student Account</span>
                    <ArrowRight className="w-4 h-4 text-[#C87941]" />
                  </>
                )}
              </button>
            </form>

            {/* Bottom Login Prompt */}
            <p className="text-center text-xs text-[#6B6F68] mt-6">
              Already have an account?{" "}
              <Link
                to="/student/login"
                className="font-semibold text-[#C87941] hover:text-[#B56A35] transition-colors"
              >
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
