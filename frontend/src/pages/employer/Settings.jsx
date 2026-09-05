import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { auth } from "../../services/api";
import {
  Lock,
  Bell,
  Building2,
  Shield,
  Eye,
  EyeOff,
  Save,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

const EmployerSettings = () => {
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
    candidate_applications: true,
    interview_reminders: true,
    candidate_messages: true,
    weekly_reports: false,
  });

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!passwordData.current_password) {
      toast.error("សូមបញ្ចូលពាក្យសម្ងាត់បច្ចុប្បន្ន");
      return;
    }
    if (passwordData.new_password.length < 8) {
      toast.error("ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងតិច ៨ តួអក្សរ");
      return;
    }
    if (passwordData.new_password !== passwordData.new_password_confirmation) {
      toast.error("ពាក្យសម្ងាត់ថ្មីមិនដូចគ្នាទេ");
      return;
    }

    setPasswordLoading(true);
    try {
      await auth.changePassword(passwordData);
      toast.success("បានប្តូរពាក្យសម្ងាត់ដោយជោគជ័យ!");
      setPasswordData({
        current_password: "",
        new_password: "",
        new_password_confirmation: "",
      });
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពពាក្យសម្ងាត់",
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          ការកំណត់ប្រព័ន្ធរបស់និយោជក
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          គ្រប់គ្រងព័ត៌មានសម្ងាត់ ការជូនដំណឹងរបស់ក្រុម
          និងការចូលប្រើប្រាស់ក្រុមហ៊ុន
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-2">
        <button
          onClick={() => setActiveTab("security")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeTab === "security"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          សុវត្ថិភាព និងពាក្យសម្ងាត់
        </button>
        <button
          onClick={() => setActiveTab("notifications")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeTab === "notifications"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          ការជូនដំណឹង
        </button>
        <button
          onClick={() => setActiveTab("company")}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
            activeTab === "company"
              ? "bg-emerald-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          ក្រុមហ៊ុន និងគណនី
        </button>
      </div>

      {/* SECURITY TAB */}
      {activeTab === "security" && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fadeIn">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-600">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                ប្តូរពាក្យសម្ងាត់
              </h2>
              <p className="text-xs text-gray-500">
                ការពារផ្ទាំងគ្រប់គ្រងនិយោជករបស់អ្នកដោយពាក្យសម្ងាត់ដែលមានសុវត្ថិភាព
              </p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-lg">
            {/* Hidden username input for Chrome autofill & accessibility */}
            <input
              type="text"
              name="username"
              value={user?.email || "employer"}
              autoComplete="username"
              className="hidden"
              readOnly
              aria-hidden="true"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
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
                  className="w-full pl-4 pr-12 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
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
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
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
                  className="w-full pl-4 pr-12 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                  placeholder="យ៉ាងតិច ៨ តួអក្សរ"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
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
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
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
                  className="w-full pl-4 pr-12 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                  placeholder="បញ្ចូលពាក្យសម្ងាត់ថ្មីម្តងទៀត"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={passwordLoading}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 text-sm transition-colors flex items-center gap-2 disabled:opacity-70"
            >
              {passwordLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  กำลังធ្វើបច្ចុប្បន្នភាព...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  ធ្វើបច្ចុប្បន្នភាពពាក្យសម្ងាត់
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* NOTIFICATIONS TAB */}
      {activeTab === "notifications" && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fadeIn space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-teal-50 text-teal-600">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                ការជូនដំណឹងជ្រើសរើសបុគ្គលិក
              </h2>
              <p className="text-xs text-gray-500">
                ជ្រើសរើសការជូនដំណឹងនៅពេលមានបេក្ខជនដាក់ពាក្យ ឬផ្ញើសារ
              </p>
            </div>
          </div>

          <div className="divide-y divide-gray-100 max-w-xl">
            {[
              {
                key: "candidate_applications",
                title: "ពាក្យស្នើសុំការងារថ្មី",
                desc: "ទទួលបានអ៊ីមែលភ្លាមៗនៅពេលបេក្ខជនដាក់ពាក្យសុំការងារ",
              },
              {
                key: "candidate_messages",
                title: "សារពីបេក្ខជន",
                desc: "ទទួលការជូនដំណឹងនៅពេលអ្នកស្វែងរកការងារឆ្លើយតប ឬផ្ញើសារផ្ទាល់",
              },
              {
                key: "interview_reminders",
                title: "ការរំលឹកកាលវិភាគសម្ភាសន៍",
                desc: "ទទួលបានការរំលឹកមុនពេលកាលវិភាគសម្ភាសន៍បេក្ខជនមកដល់",
              },
              {
                key: "weekly_reports",
                title: "សេចក្តីសង្ខេបការជួលប្រចាំសប្តាហ៍",
                desc: "รับការវិភាគប្រចាំសប្តាហ៍ស្តីពីការចូលមើលការងារ បេក្ខជន និងបញ្ជីសម្រាំង",
              },
            ].map((item) => (
              <div
                key={item.key}
                className="py-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-gray-900 text-sm">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNotifications({
                      ...notifications,
                      [item.key]: !notifications[item.key],
                    });
                    toast.success("បានធ្វើបច្ចុប្បន្នភាពចំណូលចិត្ត");
                  }}
                  className={`relative w-11 h-6 rounded-full transition-colors ${
                    notifications[item.key] ? "bg-emerald-600" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${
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

      {/* COMPANY TAB */}
      {activeTab === "company" && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 animate-fadeIn space-y-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                ក្រុមហ៊ុន និងកន្លែងការងារ
              </h2>
              <p className="text-xs text-gray-500">
                គ្រប់គ្រងគណនីនិយោជក និងតំណភ្ជាប់ប្រវត្តិរូបក្រុមហ៊ុនរបស់អ្នក
              </p>
            </div>
          </div>

          <div className="space-y-4 max-w-xl text-sm">
            <div className="p-4 rounded-2xl bg-gray-50 flex items-center justify-between">
              <div>
                <p className="font-semibold text-gray-900">
                  ទំព័រប្រវត្តិរូបក្រុមហ៊ុន
                </p>
                <p className="text-xs text-gray-500">
                  កែសម្រួលការពណ៌នា លូហ្គោ និងព័ត៌មានទំនាក់ទំនងរបស់ក្រុមហ៊ុន
                </p>
              </div>
              <Link
                to="/employer/company"
                className="px-4 py-2 rounded-xl bg-white border border-gray-200 font-medium text-emerald-600 hover:bg-emerald-50 text-xs transition-colors"
              >
                គ្រប់គ្រងប្រវត្តិរូប
              </Link>
            </div>

            <div className="p-4 rounded-2xl border border-red-100 bg-red-50/50">
              <h3 className="font-bold text-red-900 text-sm">
                ចាកចេញពីឧបករណ៍ទាំងអស់
              </h3>
              <p className="text-xs text-red-600 mt-1">
                បញ្ចប់សម័យប្រើប្រាស់និយោជករបស់អ្នកនៅលើឧបករណ៍នេះ។
              </p>
              <button
                onClick={logout}
                className="mt-3 px-4 py-2 rounded-xl bg-red-600 text-white font-medium text-xs hover:bg-red-700 transition-colors"
              >
                ចាកចេញ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployerSettings;
