import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { companies } from "../../services/api";
import {
  Building2,
  Globe,
  Mail,
  Phone,
  MapPin,
  Users,
  Save,
  Camera,
  AlertCircle,
  CheckCircle,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";

const EmployerCompanyProfile = () => {
  const { user } = useAuth();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    industry: "",
    company_size: "",
    website: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    country: "",
  });

  useEffect(() => {
    fetchCompany();
  }, []);

  const fetchCompany = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await companies.getEmployerCompany();
      const data = response?.data?.data || null;
      setCompany(data);

      if (data) {
        setFormData({
          name: data.name || "",
          description: data.description || "",
          industry: data.industry || "",
          company_size: data.company_size || "",
          website: data.website || "",
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
          city: data.city || "",
          province: data.province || "",
          country: data.country || "",
        });
        if (data.logo) {
          const logoUrl = data.logo.startsWith("http")
            ? data.logo
            : `http://localhost:8000/storage/${data.logo}`;
          setLogoPreview(logoUrl);
        }
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setCompany(null);
        setError(null);
      } else {
        console.error("Error fetching company:", err);
        setError("Failed to load company profile");
      }
    } finally {
      setLoading(false);
    }
  };

  const getLogoUrl = () => {
    if (logoPreview) return logoPreview;
    if (company?.logo) {
      if (company.logo.startsWith("http")) return company.logo;
      if (company.logo.startsWith("/storage/")) return company.logo;
      return `http://localhost:8000/storage/${company.logo}`;
    }
    return null;
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = "Company name is required";
    if (!formData.email) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email is invalid";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setSuccess(false);
    try {
      if (company) {
        await companies.update(company.id, formData);
        toast.success("Company updated successfully!");
      } else {
        await companies.create(formData);
        toast.success("Company created successfully!");
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      fetchCompany();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save company");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be less than 2MB");
      return;
    }

    setLogoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadLogo = async () => {
    if (!logoFile || !company) {
      toast.error("Please select an image first");
      return;
    }

    try {
      await companies.uploadLogo(company.id, logoFile);
      toast.success("Logo uploaded successfully!");
      setLogoFile(null);
      fetchCompany();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to upload logo");
    }
  };

  if (loading) {
    return (
      <div className="font-['Kantumruy_Pro',sans-serif]">
        <link
          href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
          rel="stylesheet"
        />
        <Loading message="Loading company profile..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="font-['Kantumruy_Pro',sans-serif]">
        <link
          href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
          rel="stylesheet"
        />
        <ErrorState message={error} onRetry={fetchCompany} />
      </div>
    );
  }

  const logoUrl = getLogoUrl();

  return (
    <div className="max-w-4xl mx-auto font-['Kantumruy_Pro',sans-serif]">
      {/* ភ្ជាប់ពុម្ពអក្សរ Kantumruy Pro */}
      <link
        href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
        rel="stylesheet"
      />

      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        ព័ត៌មានក្រុមហ៊ុន
      </h1>

      <div className="bg-white rounded-2xl shadow-sm p-6">
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            {/* Logo Display */}
            <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={company?.name || "Logo"}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    console.error("Logo failed to load:", logoUrl);
                    e.target.style.display = "none";
                    const parent = e.target.parentElement;
                    parent.className =
                      "w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50";
                    parent.innerHTML = `<Building2 className="w-10 h-10 text-gray-400" />`;
                  }}
                />
              ) : (
                <Building2 className="w-10 h-10 text-gray-400" />
              )}
            </div>

            {/* Camera button for logo upload */}
            <label className="absolute -bottom-2 -right-2 p-1.5 bg-blue-600 rounded-full cursor-pointer hover:bg-blue-700 transition-colors shadow-lg">
              <Camera className="w-4 h-4 text-white" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoChange}
              />
            </label>
          </div>

          <p className="text-sm text-gray-500 mt-2">
            ចុចលើរូបកាមេរ៉ាដើម្បីផ្លាស់ប្តូររូបសញ្ញាក្រុមហ៊ុន
          </p>

          {logoFile && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-sm text-green-600">
                ✓ បានជ្រើសរើស {logoFile.name}
              </span>
              <button
                onClick={handleUploadLogo}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                ផ្ទុកឡើងរូបសញ្ញា
              </button>
            </div>
          )}

          {company?.status && (
            <span
              className={`mt-2 text-xs px-3 py-1 rounded-full ${
                company.status === "approved"
                  ? "bg-green-100 text-green-700"
                  : company.status === "pending"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-red-100 text-red-700"
              }`}
            >
              ស្ថានភាព៖ {company.status}
            </span>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ឈ្មោះក្រុមហ៊ុន <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                  errors.name ? "border-red-500" : "border-gray-200"
                }`}
                placeholder="ឈ្មោះក្រុមហ៊ុន"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                វិស័យ
              </label>
              <input
                type="text"
                value={formData.industry}
                onChange={(e) =>
                  setFormData({ ...formData, industry: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="ឧទាហរណ៍៖ បច្ចេកវិទ្យា"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              បរិយាយ
            </label>
            <textarea
              rows="4"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              placeholder="ប្រាប់យើងពីក្រុមហ៊ុនរបស់អ្នក..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ទំហំក្រុមហ៊ុន
              </label>
              <select
                value={formData.company_size}
                onChange={(e) =>
                  setFormData({ ...formData, company_size: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white"
              >
                <option value="">ជ្រើសរើសទំហំ</option>
                <option value="1-10">បុគ្គលិក ១-១០ នាក់</option>
                <option value="11-50">បុគ្គលិក ១១-៥០ នាក់</option>
                <option value="51-200">បុគ្គលិក ៥១-២០០ នាក់</option>
                <option value="201-500">បុគ្គលិក ២០១-៥០០ នាក់</option>
                <option value="501-1000">បុគ្គលិក ៥០១-១០០០ នាក់</option>
                <option value="1000+">បុគ្គលិក ១០០០+ នាក់ឡើងទៅ</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                គេហទំព័រ
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Globe className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) =>
                    setFormData({ ...formData, website: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  placeholder="https://example.com"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                អ៊ីមែល <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className={`w-full pl-10 pr-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none ${
                    errors.email ? "border-red-500" : "border-gray-200"
                  }`}
                  placeholder="company@example.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">{errors.email}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                លេខទូរស័ព្ទ
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  placeholder="+855 12 345 678"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              អាសយដ្ឋាន
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="អាសយដ្ឋានផ្លូវ"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                រាជធានី/ខេត្ត (ក្រុង)
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) =>
                  setFormData({ ...formData, city: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="រាជធានី/ក្រុង"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ខេត្ត
              </label>
              <input
                type="text"
                value={formData.province}
                onChange={(e) =>
                  setFormData({ ...formData, province: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="ខេត្ត"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                ប្រទេស
              </label>
              <input
                type="text"
                value={formData.country}
                onChange={(e) =>
                  setFormData({ ...formData, country: e.target.value })
                }
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                placeholder="ប្រទេស"
              />
            </div>
          </div>

          {success && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-green-50 text-green-700 text-sm">
              <CheckCircle className="w-5 h-5" />
              បានធ្វើបច្ចុប្បន្នភាពព័ត៌មានក្រុមហ៊ុនដោយជោគជ័យ!
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-medium hover:shadow-lg hover:shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {saving ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                កំពុងរក្សាទុក...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                {company ? "កែប្រែព័ត៌មានក្រុមហ៊ុន" : "បង្កើតក្រុមហ៊ុន"}
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default EmployerCompanyProfile;
