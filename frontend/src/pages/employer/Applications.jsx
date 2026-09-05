import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { applications } from "../../services/api";
import {
  Users,
  Briefcase,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Download,
  Mail,
  Calendar,
  Filter,
  Search,
} from "lucide-react";
import toast from "react-hot-toast";

const EmployerApplications = () => {
  const [appList, setAppList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const [appsRes, statsRes] = await Promise.all([
        applications
          .getEmployerApplications()
          .catch(() => ({ data: { data: [] } })),
        applications.getStats().catch(() => ({ data: { data: {} } })),
      ]);
      const rawData = appsRes?.data?.data;
      const list = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
          ? rawData.data
          : [];
      setAppList(list);
      setStats(statsRes?.data?.data || {});
    } catch (error) {
      console.error("Error fetching applications:", error);
      toast.error("បរាជ័យក្នុងការទាញយកពាក្យសុំធ្វើការ");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await applications.updateStatus(id, status);
      toast.success("បានធ្វើបច្ចុប្បន្នភាពស្ថានភាពពាក្យសុំ");
      fetchApplications();
    } catch (error) {
      toast.error("បរាជ័យក្នុងការធ្វើបច្ចុប្បន្នភាពស្ថានភាព");
    }
  };

  const handleDownloadResume = (resume) => {
    if (!resume) {
      toast.error("មិនមានឯកសារ CV សម្រាប់ទាញយកទេ");
      return;
    }
    const fileUrl = resume.file_url || (resume.file ? `http://localhost:8000/storage/${resume.file}` : null);
    if (fileUrl) {
      window.open(fileUrl, "_blank");
    } else {
      toast.error("មិនអាចបើកឯកសារ CV បានទេ");
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-800",
      reviewing: "bg-blue-100 text-blue-800",
      shortlisted: "bg-purple-100 text-purple-800",
      interview: "bg-indigo-100 text-indigo-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
    };
    return badges[status] || "bg-gray-100 text-gray-800";
  };

  const getStatusLabelKhmer = (status) => {
    const labels = {
      pending: "រង់ចាំ",
      reviewing: "កំពុងពិនិត្យ",
      shortlisted: "ជាប់បញ្ជីសម្រាំង",
      interview: "សម្ភាសន៍",
      accepted: "បានទទួលយក",
      rejected: "បានបដិសេធ",
    };
    return labels[status] || status;
  };

  const filteredApps = appList
    .filter((app) => filter === "all" || app.status === filter)
    .filter(
      (app) =>
        app.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.job?.title?.toLowerCase().includes(searchTerm.toLowerCase()),
    );

  const statusOptions = [
    { value: "all", label: "ទាំងអស់" },
    { value: "pending", label: "រង់ចាំ" },
    { value: "reviewing", label: "កំពុងពិនិត្យ" },
    { value: "shortlisted", label: "ជាប់បញ្ជីសម្រាំង" },
    { value: "interview", label: "សម្ភាសន៍" },
    { value: "accepted", label: "បានទទួលយក" },
    { value: "rejected", label: "បានបដិសេធ" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 font-['Kantumruy_Pro',sans-serif]">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="font-['Kantumruy_Pro',sans-serif]">
      {/* ភ្ជាប់ពុម្ពអក្សរ Kantumruy Pro */}
      <link
        href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
        rel="stylesheet"
      />

      <h1 className="text-2xl font-bold text-gray-900 mb-6">ពាក្យសុំធ្វើការ</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: "សរុប", value: stats.total || 0, color: "blue" },
          { label: "រង់ចាំ", value: stats.pending || 0, color: "yellow" },
          {
            label: "ជាប់បញ្ជីសម្រាំង",
            value: stats.shortlisted || 0,
            color: "purple",
          },
          { label: "បានទទួលយក", value: stats.accepted || 0, color: "green" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-2xl shadow-sm p-4 text-center"
          >
            <p className={`text-2xl font-bold text-${stat.color}-600`}>
              {stat.value}
            </p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === opt.value
                  ? "bg-emerald-600 text-white shadow-md"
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
            placeholder="ស្វែងរកបេក្ខជន..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none w-full md:w-64"
          />
        </div>
      </div>

      {filteredApps.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            គ្មានពាក្យសុំធ្វើការ
          </h3>
          <p className="text-gray-500">
            {searchTerm
              ? "រកមិនឃើញពាក្យសុំដែលត្រូវគ្នាទេ"
              : "មិនទាន់មានពាក្យសុំសម្រាប់មុខតំណែងការងាររបស់អ្នកនៅឡើយទេ"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => (
            <div
              key={app.id}
              className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-6"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    <div className="p-3 rounded-xl bg-emerald-50">
                      <Users className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {app.user?.name}
                        </h3>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${getStatusBadge(app.status)} capitalize`}
                        >
                          {getStatusLabelKhmer(app.status)}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm">
                        បានដាក់ពាក្យទៅកាន់៖{" "}
                        <Link
                          to={`/jobs/${app.job?.id}`}
                          className="hover:text-emerald-600 font-medium"
                        >
                          {app.job?.title}
                        </Link>
                      </p>
                      <div className="flex flex-wrap gap-3 mt-1 text-sm text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" />
                          {app.user?.email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          បានដាក់ពាក្យនៅ៖{" "}
                          {new Date(app.applied_at).toLocaleDateString()}
                        </span>
                      </div>
                      {app.cover_letter && (
                        <p className="mt-2 text-sm text-gray-600 line-clamp-2 bg-gray-50 p-2 rounded-lg">
                          {app.cover_letter}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={app.status || "pending"}
                    onChange={(e) => handleStatusChange(app.id, e.target.value)}
                    className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                  >
                    <option value="pending">រង់ចាំ</option>
                    <option value="reviewing">កំពុងពិនិត្យ</option>
                    <option value="shortlisted">ជាប់បញ្ជីសម្រាំង</option>
                    <option value="interview">សម្ភាសន៍</option>
                    <option value="accepted">ទទួលយក</option>
                    <option value="rejected">បដិសេធ</option>
                  </select>
                  <Link
                    to={`/jobs/${app.job?.id}`}
                    className="p-2 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                    title="មើលការងារ"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  {app.resume?.file && (
                    <button
                      onClick={() => handleDownloadResume(app.resume)}
                      className="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="ទាញយកប្រវត្តិរូបសង្ខេប (CV)"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployerApplications;
