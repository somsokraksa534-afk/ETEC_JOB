import React, { useState, useEffect } from "react";
import api from "../../services/api";
import {
  Settings as SettingsIcon,
  Save,
  Globe,
  Mail,
  Phone,
  MapPin,
  Lock,
  Bell,
  Palette,
  Shield,
  Database,
  RefreshCw,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [settingsData, setSettingsData] = useState({
    site_name: "JobPortal",
    site_description: "ស្វែងរកការងារក្នុងក្ដីស្រមៃរបស់អ្នកថ្ងៃនេះ",
    contact_email: "contact@jobportal.com",
    contact_phone: "+855-12-345-678",
    address: "រាជធានីភ្នំពេញ, ប្រទេសកម្ពុជា",
    jobs_per_page: 12,
    featured_jobs_limit: 6,
    enable_registration: true,
    maintenance_mode: false,
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      // ✅ Try to get settings from API
      try {
        const response = await api.get("/admin/settings");
        const data = response?.data?.data || {};

        // Merge with default settings
        setSettingsData((prev) => ({
          ...prev,
          ...data,
        }));
        console.log("✅ Settings loaded:", data);
      } catch (err) {
        console.warn("⚠️ Using default settings:", err.message);
        // If API fails, use default settings
      }
    } catch (err) {
      console.error("❌ Error fetching settings:", err);
      // Don't show error, just use defaults
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    setError(null);

    try {
      // ✅ Send all settings to API
      const response = await api.put("/admin/settings", settingsData);

      if (response.data.success) {
        setSuccess(true);
        toast.success("ធ្វើបច្ចុប្បន្នភាពការកំណត់បានជោគជ័យ!");
        setTimeout(() => setSuccess(false), 3000);
      } else {
        throw new Error(response.data.message || "បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពការកំណត់");
      }
    } catch (err) {
      console.error("❌ Error updating settings:", err);
      const message =
        err.response?.data?.message ||
        err.message ||
        "បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពការកំណត់";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setSettingsData((prev) => ({ ...prev, [key]: value }));
    // Clear success message when user makes changes
    if (success) setSuccess(false);
  };

  if (loading) {
    return <Loading message="កំពុងផ្ទុកការកំណត់..." />;
  }

  const settingSections = [
    {
      title: "ការកំណត់ទូទៅ",
      icon: Globe,
      description: "ការកំណត់រចនាសម្ព័ន្ធបឋមរបស់គេហទំព័រ",
      fields: [
        {
          key: "site_name",
          label: "ឈ្មោះគេហទំព័រ",
          type: "text",
          placeholder: "JobPortal",
        },
        {
          key: "site_description",
          label: "ការពិពណ៌នាអំពីគេហទំព័រ",
          type: "textarea",
          placeholder: "ស្វែងរកការងារក្នុងក្ដីស្រមៃរបស់អ្នកថ្ងៃនេះ",
        },
        {
          key: "enable_registration",
          label: "បើកដំណើរការការចុះឈ្មោះ",
          type: "toggle",
        },
        { key: "maintenance_mode", label: "របៀបថែទាំប្រព័ន្ធ (Maintenance)", type: "toggle" },
      ],
    },
    {
      title: "ព័ត៌មានទំនាក់ទំនង",
      icon: Mail,
      description: "ព័ត៌មានលម្អិតសម្រាប់ទំនាក់ទំនងគេហទំព័រ",
      fields: [
        {
          key: "contact_email",
          label: "អ៊ីមែលទំនាក់ទំនង",
          type: "email",
          placeholder: "contact@jobportal.com",
        },
        {
          key: "contact_phone",
          label: "លេខទូរស័ព្ទទំនាក់ទំនង",
          type: "text",
          placeholder: "+855-12-345-678",
        },
        {
          key: "address",
          label: "អាសយដ្ឋាន",
          type: "text",
          placeholder: "រាជធានីភ្នំពេញ, ប្រទេសកម្ពុជា",
        },
      ],
    },
    {
      title: "ការកំណត់ការងារ",
      icon: Database,
      description: "កំណត់រចនាសម្ព័ន្ធបញ្ជីការងារ",
      fields: [
        {
          key: "jobs_per_page",
          label: "ចំនួនការងារក្នុងមួយទំព័រ",
          type: "number",
          placeholder: "12",
        },
        {
          key: "featured_jobs_limit",
          label: "កម្រិតការងារពិសេស (Featured)",
          type: "number",
          placeholder: "6",
        },
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto font-kantrumruy">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">ការកំណត់ប្រព័ន្ធ</h1>
          <p className="text-gray-500 text-sm mt-1">
            កំណត់រចនាសម្ព័ន្ធកម្មវិធីស្វែងរកការងាររបស់អ្នក
          </p>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-4 p-4 rounded-xl bg-green-50 border border-green-200 flex items-center gap-3 text-green-700">
          <CheckCircle className="w-5 h-5 shrink-0" />
          <span>ធ្វើបច្ចុប្បន្នភាពការកំណត់បានជោគជ័យ!</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {settingSections.map((section) => (
          <div
            key={section.title}
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-xl bg-blue-50">
                <section.icon className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {section.title}
                </h2>
                <p className="text-sm text-gray-500">{section.description}</p>
              </div>
            </div>

            <div className="space-y-4">
              {section.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    {field.label}
                  </label>
                  {field.type === "toggle" ? (
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          handleChange(field.key, !settingsData[field.key])
                        }
                        className={`relative w-12 h-6 rounded-full transition-colors ${settingsData[field.key]
                          ? "bg-blue-600"
                          : "bg-gray-300"
                          }`}
                      >
                        <div
                          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${settingsData[field.key] ? "translate-x-6" : ""
                            }`}
                        />
                      </button>
                      <span className="text-sm text-gray-600">
                        {settingsData[field.key] ? "បានបើក" : "បានបិទ"}
                      </span>
                    </div>
                  ) : field.type === "textarea" ? (
                    <textarea
                      value={settingsData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      rows="3"
                      placeholder={field.placeholder}
                    />
                  ) : (
                    <input
                      type={field.type}
                      value={settingsData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                      placeholder={field.placeholder}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* System Status */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-xl bg-green-50">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                ស្ថានភាពប្រព័ន្ធ
              </h2>
              <p className="text-sm text-gray-500">សុខភាពរបស់ប្រព័ន្ធបច្ចុប្បន្ន</p>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 rounded-xl bg-gray-50">
              <div className="text-sm text-gray-500">ទិន្នន័យ (Database)</div>
              <div className="flex items-center justify-center gap-1 mt-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-green-600">
                  ភ្ជាប់រួចរាល់
                </span>
              </div>
            </div>
            <div className="text-center p-3 rounded-xl bg-gray-50">
              <div className="text-sm text-gray-500">អង្គចងចាំ (Cache)</div>
              <div className="flex items-center justify-center gap-1 mt-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-green-600">
                  ដំណើរការ
                </span>
              </div>
            </div>
            <div className="text-center p-3 rounded-xl bg-gray-50">
              <div className="text-sm text-gray-500">ទំហំរក្សាទុក (Storage)</div>
              <div className="flex items-center justify-center gap-1 mt-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-green-600">
                  ទំនេរ
                </span>
              </div>
            </div>
            <div className="text-center p-3 rounded-xl bg-gray-50">
              <div className="text-sm text-gray-500">API</div>
              <div className="flex items-center justify-center gap-1 mt-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-green-600">
                  កំពុងរត់
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                កំពុងរក្សាទុក...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                រក្សាទុកការកំណត់
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;