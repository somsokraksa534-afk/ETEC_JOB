import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import {
  Building2,
  Search,
  Mail,
  Users,
  Briefcase,
  Eye,
  Trash2,
  Plus,
  X,
  Save,
  Globe,
  Phone,
  MapPin,
  Edit,
  Camera,
  Image as ImageIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";

const AdminCompanies = () => {
  const [companyList, setCompanyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCreator, setFilterCreator] = useState("all");

  const [showForm, setShowForm] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [submitting, setSubmitting] = useState(false);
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
    status: "approved",
  });

  useEffect(() => {
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get("/admin/companies");
      const rawData = response?.data?.data;
      const data = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
        ? rawData.data
        : Array.isArray(response?.data)
        ? response.data
        : [];
      setCompanyList(data);
    } catch (err) {
      console.error("Error fetching companies:", err);
      setError("Failed to load companies. Please try again.");
      setCompanyList([]);
    } finally {
      setLoading(false);
    }
  };

  const getLogoUrl = (company) => {
    if (!company) return null;

    // If logo_url exists, use it
    if (company.logo_url) {
      return company.logo_url;
    }

    // If logo exists, construct URL
    if (company.logo) {
      if (company.logo.startsWith("http")) {
        return company.logo;
      }
      if (company.logo.startsWith("/storage/")) {
        return company.logo;
      }
      return `http://localhost:8000/storage/${company.logo}`;
    }

    return null;
  };

  const resetForm = () => {
    setFormData({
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
      status: "approved",
    });
    setLogoFile(null);
    setLogoPreview(null);
    setEditingCompany(null);
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        return;
      }
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDirectLogoUpload = async (companyId, file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5MB");
      return;
    }

    const toastId = toast.loading("Uploading logo...");
    try {
      const uploadFormData = new FormData();
      uploadFormData.append("logo", file);
      const res = await api.post(`/admin/companies/${companyId}/logo`, uploadFormData);
      if (res.data?.success) {
        toast.success("Logo uploaded successfully!", { id: toastId });
        fetchCompanies();
      } else {
        toast.error(res.data?.message || "Failed to upload logo", { id: toastId });
      }
    } catch (err) {
      console.error("Upload error:", err);
      const msg =
        err.response?.data?.errors?.logo?.[0] ||
        err.response?.data?.message ||
        "Failed to upload logo";
      toast.error(msg, { id: toastId });
    }
  };

  const handleEdit = (company) => {
    setEditingCompany(company);
    setFormData({
      name: company.name || "",
      description: company.description || "",
      industry: company.industry || "",
      company_size: company.company_size || "",
      website: company.website || "",
      email: company.email || "",
      phone: company.phone || "",
      address: company.address || "",
      city: company.city || "",
      province: company.province || "",
      country: company.country || "",
      status: company.status || "pending",
    });
    setLogoPreview(getLogoUrl(company));
    setLogoFile(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const companyData = { ...formData };

      let response;
      if (editingCompany) {
        response = await api.put(
          `/admin/companies/${editingCompany.id}`,
          companyData,
        );
        toast.success("Company updated successfully");
      } else {
        response = await api.post("/admin/companies", companyData);
        toast.success("Company created successfully");
      }

      const companyId = response.data.data.id;

      // Upload logo if selected
      if (logoFile) {
        try {
          const uploadFormData = new FormData();
          uploadFormData.append("logo", logoFile);
          const uploadResponse = await api.post(
            `/admin/companies/${companyId}/logo`,
            uploadFormData,
          );

          if (uploadResponse.data?.success) {
            toast.success("Logo uploaded successfully!");
          } else {
            toast.error(uploadResponse.data?.message || "Logo upload failed");
          }
        } catch (err) {
          console.error("Logo upload error:", err);
          const errMsg =
            err.response?.data?.errors?.logo?.[0] ||
            err.response?.data?.message ||
            "Company saved but logo upload failed";
          toast.error(errMsg);
        }
      }

      setShowForm(false);
      resetForm();
      fetchCompanies();
    } catch (err) {
      console.error("Error saving company:", err);
      toast.error(err.response?.data?.message || "Failed to save company");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/admin/companies/${id}/status`, { status });
      toast.success("Company status updated");
      fetchCompanies();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this company?"))
      return;
    try {
      await api.delete(`/admin/companies/${id}`);
      toast.success("Company deleted successfully");
      fetchCompanies();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete company");
    }
  };

  const filteredCompanies = Array.isArray(companyList)
    ? companyList
        .filter(
          (company) =>
            filterStatus === "all" || company?.status === filterStatus,
        )
        .filter((company) => {
          if (filterCreator === "all") return true;
          const isAdmin =
            company?.is_admin_created || company?.user?.role === "admin";
          if (filterCreator === "admin") return isAdmin;
          if (filterCreator === "employer") return !isAdmin;
          return true;
        })
        .filter(
          (company) =>
            company?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            company?.industry?.toLowerCase().includes(searchTerm.toLowerCase()),
        )
    : [];

  const statusOptions = [
    { value: "all", label: "ស្ថានភាពទាំងអស់" },
    { value: "pending", label: "រង់ចាំពិនិត្យ" },
    { value: "approved", label: "អនុម័តរួច" },
    { value: "rejected", label: "បដិសេធ" },
    { value: "suspended", label: "ផ្អាក" },
  ];

  const sizeOptions = [
    { value: "", label: "Select Size" },
    { value: "1-10", label: "1-10 employees" },
    { value: "11-50", label: "11-50 employees" },
    { value: "51-200", label: "51-200 employees" },
    { value: "201-500", label: "201-500 employees" },
    { value: "501-1000", label: "501-1000 employees" },
    { value: "1000+", label: "1000+ employees" },
  ];

  if (loading) {
    return <Loading message="Loading companies..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchCompanies} />;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Companies</h1>
          <p className="text-gray-500 text-sm mt-1">
            {Array.isArray(companyList) ? companyList.length : 0} total
            companies
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
            if (!showForm) window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="mt-4 sm:mt-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "Add New Company"}
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            {editingCompany ? "កែប្រែក្រុមហ៊ុន" : "បង្កើតក្រុមហ៊ុនថ្មី (សម្រាប់អតិថិជន)"}
          </h2>
          <div className="p-3.5 mb-4 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-2.5 text-blue-800 text-xs leading-relaxed">
            <Building2 className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <p>
              <strong>ក្រុមហ៊ុនសម្រាប់អតិថិជន៖</strong> អ្នកអាចបង្កើតក្រុមហ៊ុនសម្រាប់ម្ចាស់អាជីវកម្មដែលមិនបានចុះឈ្មោះផ្ទាល់។ ក្រុមហ៊ុនដែលបង្កើតដោយ Admin នេះ នឹងអាចជ្រើសរើសបាននៅពេល Admin បង្កើតការងារថ្មីនៅលើទំព័រ <strong>គ្រប់គ្រងការងារ</strong>។
            </p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Logo Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Logo
              </label>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 hover:bg-gray-100 transition-colors">
                    {logoPreview ? (
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = "none";
                          const parent = e.target.parentElement;
                          parent.innerHTML = `<div class="text-center"><Building2 class="w-8 h-8 text-gray-400 mx-auto" /><span class="text-xs text-gray-400">No logo</span></div>`;
                        }}
                      />
                    ) : (
                      <div className="text-center">
                        <Building2 className="w-8 h-8 text-gray-400 mx-auto" />
                        <span className="text-xs text-gray-400">No logo</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const input =
                        document.querySelector('input[type="file"]');
                      if (input) input.click();
                    }}
                    className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-blue-600 text-white hover:bg-blue-700 shadow-lg"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Upload company logo</p>
                  <p className="text-xs text-gray-400">
                    PNG, JPG, SVG, WEBP, AVIF (Max 5MB)
                  </p>
                  {logoFile && (
                    <p className="text-xs text-green-600 mt-1">
                      ✓ {logoFile.name}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Company name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Industry
                </label>
                <input
                  type="text"
                  value={formData.industry}
                  onChange={(e) =>
                    setFormData({ ...formData, industry: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g., Technology"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                rows="3"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                placeholder="Company description..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Size
                </label>
                <select
                  value={formData.company_size}
                  onChange={(e) =>
                    setFormData({ ...formData, company_size: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                >
                  {sizeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Website
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Globe className="w-4 h-4 text-gray-400" />
                  </div>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) =>
                      setFormData({ ...formData, website: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="w-4 h-4 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="company@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="w-4 h-4 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="+1 234 567 890"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="w-4 h-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Street address"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) =>
                    setFormData({ ...formData, city: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Province
                </label>
                <input
                  type="text"
                  value={formData.province}
                  onChange={(e) =>
                    setFormData({ ...formData, province: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Province/State"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={formData.country}
                  onChange={(e) =>
                    setFormData({ ...formData, country: e.target.value })
                  }
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="Country"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition-all font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    {editingCompany ? "Update Company" : "Create Company"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {/* Creator Filter */}
          <div className="flex bg-gray-100 p-1 rounded-xl gap-1">
            <button
              onClick={() => setFilterCreator("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterCreator === "all"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              ក្រុមហ៊ុនទាំងអស់
            </button>
            <button
              onClick={() => setFilterCreator("admin")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterCreator === "admin"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-gray-600 hover:text-blue-600"
              }`}
            >
              បង្កើតដោយ Admin
            </button>
            <button
              onClick={() => setFilterCreator("employer")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterCreator === "employer"
                  ? "bg-purple-600 text-white shadow-sm"
                  : "text-gray-600 hover:text-purple-600"
              }`}
            >
              និយោជកចុះឈ្មោះ
            </button>
          </div>

          {/* Status Filter */}
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilterStatus(opt.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                filterStatus === opt.value
                  ? "bg-gray-800 text-white shadow-sm"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="relative md:ml-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="ស្វែងរកក្រុមហ៊ុន..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-full md:w-64"
          />
        </div>
      </div>

      {/* Company List - With Logo */}
      {filteredCompanies.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Companies Found
          </h3>
          <p className="text-gray-500 mb-4">
            {searchTerm
              ? "No matching companies found"
              : 'Click "Add New Company" to create one'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredCompanies.map((company) => {
            const logoUrl = getLogoUrl(company);
            console.log("Company:", company.name, "Logo URL:", logoUrl);
            return (
              <div
                key={company.id}
                className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      {/* Company Logo */}
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0 relative group">
                        {logoUrl ? (
                          <img
                            src={logoUrl}
                            alt={company.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              console.log("Image failed to load:", logoUrl);
                              e.target.style.display = "none";
                              const parent = e.target.parentElement;
                              parent.className =
                                "w-14 h-14 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0 relative group";
                              parent.innerHTML = `<span class="text-white font-bold text-xl">${company.name?.charAt(0) || "C"}</span>`;
                            }}
                          />
                        ) : (
                          <span className="text-white font-bold text-xl">
                            {company.name?.charAt(0) || "C"}
                          </span>
                        )}
                        <label
                          className="absolute inset-0 bg-black/60 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-xl"
                          title="Change logo"
                        >
                          <Camera className="w-4 h-4 text-white" />
                          <span className="text-[10px] mt-0.5 font-medium">Logo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleDirectLogoUpload(company.id, e.target.files[0])
                            }
                          />
                        </label>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {company.name}
                          </h3>
                          {company.is_admin_created || company.user?.role === "admin" ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                              បង្កើតដោយ Admin (Client)
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                              និយោជក ({company.user?.name || "Employer"})
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">
                          {company.industry}
                        </p>
                        <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-500">
                          <span className="inline-flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5" />
                            {company.email}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" />
                            {company.company_size}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5" />
                            {company.jobs_count || 0} jobs
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={company.status || "pending"}
                      onChange={(e) =>
                        handleStatusChange(company.id, e.target.value)
                      }
                      className={`text-xs px-3 py-1.5 rounded-lg border focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none ${
                        company.status === "approved"
                          ? "border-green-300 bg-green-50 text-green-700"
                          : company.status === "pending"
                            ? "border-yellow-300 bg-yellow-50 text-yellow-700"
                            : company.status === "rejected"
                              ? "border-red-300 bg-red-50 text-red-700"
                              : "border-gray-300 bg-gray-50 text-gray-700"
                      }`}
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approve</option>
                      <option value="rejected">Reject</option>
                      <option value="suspended">Suspend</option>
                    </select>
                    {(company.is_admin_created || company.user?.role === "admin") && (
                      <Link
                        to="/admin/jobs"
                        state={{ selectedCompanyId: company.id }}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-colors inline-flex items-center gap-1.5 shadow-sm"
                        title="បង្កើតការងារសម្រាប់ក្រុមហ៊ុននេះ"
                      >
                        <Briefcase className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">បង្កើតការងារ</span>
                      </Link>
                    )}
                    <button
                      onClick={() => handleEdit(company)}
                      className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/companies/${company.id}`}
                      className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(company.id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {company.description && (
                  <p className="mt-3 text-sm text-gray-600 line-clamp-2">
                    {company.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminCompanies;
