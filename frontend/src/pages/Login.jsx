import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Mail, Lock, Eye, EyeOff, Briefcase } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = "សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែល";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវទេ";
    }

    if (!password) {
      newErrors.password = "សូមបញ្ចូលពាក្យសម្ងាត់";
    } else if (password.length < 6) {
      newErrors.password = "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងហោចណាស់ ៦ តួអក្សរ";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      const role = result.user?.role;
      if (role === "admin") navigate("/admin");
      else if (role === "employer") navigate("/employer");
      else navigate("/seeker");
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 font-['Kantumruy_Pro',sans-serif]">
      <div className="w-full max-w-md">
        <div className="bg-white border border-slate-200/80 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.08)] rounded-3xl p-8 md:p-10 relative overflow-hidden">
          {/* ក្បាលទំព័រ (Header) */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 mb-4 shadow-sm">
              <Briefcase className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900">
              សូមស្វាគមន៍មកវិញ!
            </h2>
            <p className="text-slate-500 text-sm mt-1">
              ចូលប្រើប្រាស់ដើម្បីបន្តការស្វែងរកការងាររបស់អ្នក
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* ប្រអប់បញ្ចូលអ៊ីមែល */}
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 text-sm font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.email ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                  }`}
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1.5 text-xs text-rose-500 font-medium">{errors.email}</p>
              )}
            </div>

            {/* ប្រអប់បញ្ចូលពាក្យសម្ងាត់ */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  ពាក្យសម្ងាត់
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold transition-colors"
                >
                  ភ្លេចពាក្យសម្ងាត់?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-11 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder-slate-400 text-sm font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.password ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                  }`}
                  placeholder="••••••••"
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
                <p className="mt-1.5 text-xs text-rose-500 font-medium">{errors.password}</p>
              )}
            </div>

            {/* ប៊ូតុងចូលប្រើប្រាស់ (Submit Button) */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 disabled:opacity-70 disabled:cursor-not-allowed text-sm"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  កំពុងចូលប្រើប្រាស់...
                </>
              ) : (
                "ចូលប្រើប្រាស់"
              )}
            </button>
          </form>

          {/* តំណភ្ជាប់ទៅកាន់ទំព័រចុះឈ្មោះ */}
          <p className="mt-6 text-center text-sm text-slate-600">
            មិនទាន់មានគណនីមែនទេ?{" "}
            <Link
              to="/register"
              className="text-blue-600 hover:text-blue-700 font-bold"
            >
              បង្កើតគណនីឥឡូវនេះ
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
