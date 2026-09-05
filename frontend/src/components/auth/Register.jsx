import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Phone,
  CheckCircle,
  UserCircle,
  Building2,
  UserSearch,
} from "lucide-react";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    phone: "",
    role: "seeker",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [agreed, setAgreed] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!formData.name) {
      newErrors.name = "សូមបញ្ចូលឈ្មោះពេញរបស់អ្នក";
    } else if (formData.name.length < 2) {
      newErrors.name = "ឈ្មោះត្រូវមានយ៉ាងហោចណាស់ ២ តួអក្សរ";
    }

    if (!formData.email) {
      newErrors.email = "សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែល";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ";
    }

    if (!formData.password) {
      newErrors.password = "សូមបញ្ចូលពាក្យសម្ងាត់";
    } else if (formData.password.length < 8) {
      newErrors.password = "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ ៨ តួអក្សរ";
    }

    if (!formData.password_confirmation) {
      newErrors.password_confirmation = "សូមបញ្ជាក់ពាក្យសម្ងាត់របស់អ្នក";
    } else if (formData.password !== formData.password_confirmation) {
      newErrors.password_confirmation = "ពាក្យសម្ងាត់ទាំងពីរមិនត្រូវគ្នាទេ";
    }

    if (!agreed) {
      newErrors.agreed = "អ្នកត្រូវតែយល់ព្រមតាមលក្ខខណ្ឌប្រើប្រាស់";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const result = await register(formData);
    setLoading(false);

    if (result.success) {
      const role = result.user?.role;
      if (role === "admin") navigate("/admin");
      else if (role === "employer") navigate("/employer");
      else navigate("/seeker");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-['Kantumruy_Pro',sans-serif]">
      <div className="w-full max-w-lg">
        <div className="bg-white border border-slate-200/80 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.08)] rounded-3xl p-6 sm:p-8 md:p-10 relative overflow-hidden">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 mb-3 shadow-sm">
              <UserSearch className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-black text-slate-900">បង្កើតគណនី</h2>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              ចាប់ផ្តើមដំណើរកម្សាន្តរបស់អ្នកដើម្បីស្វែងរកការងារដែលស័ក្តិសម
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                ឈ្មោះពេញ
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={`w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 text-sm font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.name ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                  }`}
                  placeholder="សុខ ជា"
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.name}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                អាសយដ្ឋានអ៊ីមែល
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 text-sm font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.email ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                  }`}
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                លេខទូរស័ព្ទ{" "}
                <span className="text-slate-400 text-xs normal-case">(មិនជម្រើសក៏បាន)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 text-sm font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                  placeholder="012 345 678"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                ពាក្យសម្ងាត់
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full pl-11 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 text-sm font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.password ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                  }`}
                  placeholder="យ៉ាងហោចណាស់ ៨ តួអក្សរ"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-500 font-medium">{errors.password}</p>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                បញ្ជាក់ពាក្យសម្ងាត់
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="password_confirmation"
                  autoComplete="new-password"
                  value={formData.password_confirmation}
                  onChange={handleChange}
                  className={`w-full pl-11 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 text-sm font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.password_confirmation
                      ? "border-rose-400 ring-2 ring-rose-400/20"
                      : ""
                  }`}
                  placeholder="បញ្ចូលពាក្យសម្ងាត់ឡើងវិញ"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password_confirmation && (
                <p className="mt-1 text-xs text-rose-500 font-medium">
                  {errors.password_confirmation}
                </p>
              )}
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                ខ្ញុំចង់
              </label>
              <div className="flex flex-col gap-2.5">
                {/* Seeker Option */}
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: "seeker" })}
                  className={`p-3.5 rounded-xl transition-all text-left flex items-center justify-between ${
                    formData.role === "seeker"
                      ? "border-2 border-blue-600 bg-blue-50/60 shadow-sm"
                      : "border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        formData.role === "seeker"
                          ? "bg-blue-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      <UserCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">
                        អ្នកស្វែងរកការងារ
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 font-normal">
                        បង្កើតប្រវត្តិរូបសង្ខេប និងដាក់ពាក្យស្នើសុំការងារ
                      </div>
                    </div>
                  </div>
                  {formData.role === "seeker" && (
                    <CheckCircle className="w-5 h-5 text-blue-600 shrink-0 ml-2" />
                  )}
                </button>

                {/* Employer Option */}
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: "employer" })}
                  className={`p-3.5 rounded-xl transition-all text-left flex items-center justify-between ${
                    formData.role === "employer"
                      ? "border-2 border-blue-600 bg-blue-50/60 shadow-sm"
                      : "border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        formData.role === "employer"
                          ? "bg-blue-600 text-white shadow-sm"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">
                        និយោជក
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 font-normal">
                        ផ្សព្វផ្សាយការងារ និងស្វែងរកបេក្ខជនដែលមានសមត្ថភាព
                      </div>
                    </div>
                  </div>
                  {formData.role === "employer" && (
                    <CheckCircle className="w-5 h-5 text-blue-600 shrink-0 ml-2" />
                  )}
                </button>
              </div>
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 mt-0.5 accent-blue-600 shrink-0"
              />
              <label className="text-xs text-slate-600 leading-relaxed font-medium">
                ខ្ញុំយល់ព្រមតាម{" "}
                <Link
                  to="/terms"
                  className="text-blue-600 hover:text-blue-700 underline font-bold"
                >
                  លក្ខខណ្ឌសេវាកម្ម
                </Link>{" "}
                និង{" "}
                <Link
                  to="/privacy"
                  className="text-blue-600 hover:text-blue-700 underline font-bold"
                >
                  គោលការណ៍ឯកជនភាព
                </Link>
              </label>
            </div>
            {errors.agreed && (
              <p className="text-xs text-rose-500 font-medium">{errors.agreed}</p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 disabled:opacity-70 disabled:cursor-not-allowed text-sm mt-2"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  កំពុងបង្កើតគណនី...
                </>
              ) : (
                <>
                  បង្កើតគណនី
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Login Link */}
          <p className="mt-6 text-center text-sm text-slate-600">
            មានគណនីរួចហើយមែនទេ?{" "}
            <Link
              to="/login"
              className="text-blue-600 hover:text-blue-700 font-bold"
            >
              ចូលប្រើប្រាស់
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
