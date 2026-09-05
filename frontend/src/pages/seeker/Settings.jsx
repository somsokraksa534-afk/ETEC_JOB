import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { auth } from "../../services/api";
import {
  Lock,
  Bell,
  Shield,
  Eye,
  EyeOff,
  Save,
  Loader2,
  LogOut,
  UserCheck,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

const SeekerSettings = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("security");

  // Password Form State
  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    new_password_confirmation: "",
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Notification toggles
  const [notifications, setNotifications] = useState({
    job_alerts: true,
    application_updates: true,
    messages: true,
    newsletter: false,
  });

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!passwordData.current_password) {
      toast.error("សូមបញ្ចូលពាក្យសម្ងាត់បច្ចុប្បន្ន");
      return;
    }
    if (passwordData.new_password.length < 8) {
      toast.error("ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងហោចណាស់ ៨ តួអក្សរ");
      return;
    }
    if (passwordData.new_password !== passwordData.new_password_confirmation) {
      toast.error("ពាក្យសម្ងាត់ថ្មីមិនត្រូវគ្នាទេ");
      return;
    }

    setPasswordLoading(true);
    try {
      await auth.changePassword(passwordData);
      toast.success("បានផ្លាស់ប្តូរពាក្យសម្ងាត់ដោយជោគជ័យ!");
      setPasswordData({
        current_password: "",
        new_password: "",
        new_password_confirmation: "",
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message || "បរាជ័យក្នុងការផ្លាស់ប្តូរពាក្យសម្ងាត់",
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
          ការកំណត់គណនី
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200/60">
            <Sparkles className="w-3 h-3 text-blue-500" />
            ការកំណត់
          </span>
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          គ្រប់គ្រងពាក្យសម្ងាត់ ការជូនដំណឹង និងឯកជនភាពគណនីរបស់អ្នក
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-slate-200/80 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveTab("security")}
          className={`px-4 py-2.5 rounded-2xl text-sm font-bold transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
            activeTab === "security"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-600 hover:bg-slate-100/80"
          }`}
        >
          <Lock className="w-4 h-4" />
          សុវត្ថិភាព និងពាក្យសម្ងាត់
        </button>

        <button
          onClick={() => setActiveTab("notifications")}
          className={`px-4 py-2.5 rounded-2xl text-sm font-bold transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
            activeTab === "notifications"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-600 hover:bg-slate-100/80"
          }`}
        >
          <Bell className="w-4 h-4" />
          ការជូនដំណឹង
        </button>

        <button
          onClick={() => setActiveTab("privacy")}
          className={`px-4 py-2.5 rounded-2xl text-sm font-bold transition-all duration-200 flex items-center gap-2 whitespace-nowrap ${
            activeTab === "privacy"
              ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
              : "text-slate-600 hover:bg-slate-100/80"
          }`}
        >
          <Shield className="w-4 h-4" />
          ឯកជនភាព និងគណនី
        </button>
      </div>

      {/* SECURITY TAB */}
      {activeTab === "security" && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                ផ្លាស់ប្តូរពាក្យសម្ងាត់
              </h2>
              <p className="text-xs font-medium text-slate-500">
                សូមប្រាកដថានិមិត្តសញ្ញាពាក្យសម្ងាត់របស់អ្នកមានកម្រិតសុវត្ថិភាពខ្ពស់
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
            {/* Hidden username input for Chrome autofill & accessibility */}
            <input
              type="text"
              name="username"
              value={user?.email || "seeker"}
              autoComplete="username"
              className="hidden"
              readOnly
              aria-hidden="true"
            />
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                ពាក្យសម្ងាត់បច្ចុប្បន្ន
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  autoComplete="current-password"
                  value={passwordData.current_password}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      current_password: e.target.value,
                    })
                  }
                  className="w-full pl-4 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showCurrent ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                ពាក្យសម្ងាត់ថ្មី
              </label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  autoComplete="new-password"
                  value={passwordData.new_password}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      new_password: e.target.value,
                    })
                  }
                  className="w-full pl-4 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm transition-all"
                  placeholder="យ៉ាងហោចណាស់ ៨ តួអក្សរ"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showNew ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                បញ្ជាក់ពាក្យសម្ងាត់ថ្មី
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  value={passwordData.new_password_confirmation}
                  onChange={(e) =>
                    setPasswordData({
                      ...passwordData,
                      new_password_confirmation: e.target.value,
                    })
                  }
                  className="w-full pl-4 pr-12 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm transition-all"
                  placeholder="បញ្ចូលពាក្យសម្ងាត់ថ្មីម្តងទៀត"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={passwordLoading}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-blue-600 text-white font-semibold hover:bg-blue-700 text-sm shadow-md shadow-blue-500/20 transition-all disabled:opacity-70"
              >
                {passwordLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    កំពុងរក្សាទុក...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    ផ្លាស់ប្តូរពាក្យសម្ងាត់
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* NOTIFICATIONS TAB */}
      {activeTab === "notifications" && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="p-3 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                ការកំណត់ការជូនដំណឹង
              </h2>
              <p className="text-xs font-medium text-slate-500">
                ជ្រើសរើសប្រភេទព័ត៌មានដែលអ្នកចង់ទទួលបានតាមរយៈប្រព័ន្ធ
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-w-xl">
            {[
              {
                key: "job_alerts",
                title: "ការណែនាំការងារថ្មីៗ",
                desc: "ទទួលបានការជូនដំណឹងនៅពេលមានការងារត្រូវនឹងជំនាញរបស់អ្នក",
              },
              {
                key: "application_updates",
                title: "បច្ចុប្បន្នភាពពាក្យសុំការងារ",
                desc: "ទទួលបានការជូនដំណឹងនៅពេលនិយោជកពិនិត្យ ឬឆ្លើយតបពាក្យសុំរបស់អ្នក",
              },
              {
                key: "messages",
                title: "សារផ្ទាល់ខ្លួន",
                desc: "ទទួលបានការជូនដំណឹងនៅពេលនិយោជកផ្ញើសារ ឬអញ្ជើញសម្ភាសន៍",
              },
              {
                key: "newsletter",
                title: "ព័ត៌មាន និងគន្លឹះការងារ",
                desc: "ទទួលបានគន្លឹះនៃការអភិវឌ្ឍជំនាញ និងព័ត៌មានទីផ្សារការងារប្រចាំសប្តាហ៍",
              },
            ].map((item) => (
              <div
                key={item.key}
                className="py-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-bold text-slate-900 text-sm">
                    {item.title}
                  </p>
                  <p className="text-xs font-medium text-slate-500 mt-0.5">
                    {item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNotifications({
                      ...notifications,
                      [item.key]: !notifications[item.key],
                    });
                    toast.success("បានធ្វើបច្ចុប្បន្នភាពការកំណត់");
                  }}
                  className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0 ${
                    notifications[item.key] ? "bg-blue-600" : "bg-slate-200"
                  }`}
                >
                  <span
                    className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-200 shadow-sm ${
                      notifications[item.key]
                        ? "translate-x-6"
                        : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* PRIVACY TAB */}
      {activeTab === "privacy" && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="p-3 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                ឯកជនភាព និងការមើលឃើញព័ត៌មាន
              </h2>
              <p className="text-xs font-medium text-slate-500">
                គ្រប់គ្រងព័ត៌មានសាធារណៈ និងសុវត្ថិភាពគណនីរបស់អ្នក
              </p>
            </div>
          </div>

          <div className="space-y-4 max-w-xl text-sm">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-slate-600">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">
                    គណនីអ្នកស្វែងរកការងារ
                  </p>
                  <p className="text-xs text-slate-500 font-medium">
                    ចូលប្រើប្រាស់ដោយ {user?.email}
                  </p>
                </div>
              </div>
              <Link
                to="/seeker/profile"
                className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-200 font-semibold text-xs transition-all shrink-0"
              >
                កែប្រែព័ត៌មានរូបរាង
              </Link>
            </div>

            <div className="p-5 rounded-2xl border border-red-100 bg-red-50/40 space-y-2">
              <h3 className="font-bold text-red-900 text-sm">ចាកចេញពីគណនី</h3>
              <p className="text-xs text-red-600 font-medium leading-relaxed">
                ចាកចេញពីគណនីបច្ចុប្បន្នរបស់អ្នកនៅលើឧបករណ៍នេះ។
              </p>
              <div className="pt-1">
                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white font-semibold text-xs hover:bg-red-700 transition-colors shadow-sm"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  ចាកចេញ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeekerSettings;
