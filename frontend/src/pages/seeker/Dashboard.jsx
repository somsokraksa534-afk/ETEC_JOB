import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Briefcase,
  Star,
  FileText,
  Clock,
  ArrowRight,
  Calendar,
  User,
  Building2,
  Eye,
} from "lucide-react";
import { applications, savedJobs, resumes } from "../../services/api";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";

const SeekerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    applications: 0,
    savedJobs: 0,
    resumes: 0,
    interviews: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [recentSavedJobs, setRecentSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch all data with proper error handling
      const [appsRes, savedRes, resumesRes] = await Promise.all([
        applications.getAll().catch(() => ({ data: { data: [] } })),
        savedJobs.getAll().catch(() => ({ data: { data: [] } })),
        resumes.getAll().catch(() => ({ data: { data: [] } })),
      ]);

      // Helper to extract array from paginated or non-paginated responses
      const extractArray = (res) => {
        if (Array.isArray(res?.data?.data?.data)) return res.data.data.data;
        if (Array.isArray(res?.data?.data)) return res.data.data;
        if (Array.isArray(res?.data)) return res.data;
        return [];
      };

      const apps = extractArray(appsRes);
      const saved = extractArray(savedRes);
      const resumeList = extractArray(resumesRes);

      const totalApps = appsRes?.data?.data?.total ?? apps.length;
      const totalSaved = savedRes?.data?.data?.total ?? saved.length;
      const totalResumes = resumesRes?.data?.data?.total ?? resumeList.length;

      setStats({
        applications: totalApps,
        savedJobs: totalSaved,
        resumes: totalResumes,
        interviews: apps.filter((a) => a.status === "interview").length,
      });

      setRecentApplications(apps.slice(0, 3));
      setRecentSavedJobs(saved.slice(0, 3));
    } catch (err) {
      console.error("❌ Error fetching dashboard data:", err);
      setError("មិនអាចទាញយកទិន្នន័យផ្ទាំងគ្រប់គ្រងបានទេ។ សូមព្យាយាមម្តងទៀត។");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: {
        style: "bg-amber-100 text-amber-800 border-amber-200",
        label: "រង់ចាំការពិនិត្យ",
      },
      reviewing: {
        style: "bg-blue-100 text-blue-800 border-blue-200",
        label: "កំពុងពិនិត្យ",
      },
      shortlisted: {
        style: "bg-purple-100 text-purple-800 border-purple-200",
        label: "បានជ្រើសរើសដំបូង",
      },
      interview: {
        style: "bg-indigo-100 text-indigo-800 border-indigo-200",
        label: "សម្ភាសន៍",
      },
      accepted: {
        style: "bg-emerald-100 text-emerald-800 border-emerald-200",
        label: "ត្រូវបានទទួលយក",
      },
      rejected: {
        style: "bg-rose-100 text-rose-800 border-rose-200",
        label: "មិនត្រូវបានជ្រើសរើស",
      },
    };
    return badges[status] || {
      style: "bg-gray-100 text-gray-800 border-gray-200",
      label: status,
    };
  };

  const statCards = [
    {
      title: "ពាក្យសុំការងារ",
      value: stats.applications,
      icon: Briefcase,
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
      link: "/seeker/applications",
    },
    {
      title: "ការងារបានរក្សាទុក",
      value: stats.savedJobs,
      icon: Star,
      bgColor: "bg-amber-50",
      textColor: "text-amber-600",
      link: "/seeker/saved-jobs",
    },
    {
      title: "ប្រវត្តិរូបសង្ខេប (CV)",
      value: stats.resumes,
      icon: FileText,
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-600",
      link: "/seeker/resume",
    },
    {
      title: "ការសម្ភាសន៍",
      value: stats.interviews,
      icon: Calendar,
      bgColor: "bg-purple-50",
      textColor: "text-purple-600",
      link: "/seeker/applications",
    },
  ];

  if (loading) {
    return <Loading message="កំពុងទាញយកទិន្នន័យផ្ទាំងគ្រប់គ្រង..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchDashboardData} />;
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              សូមស្វាគមន៍មកវិញ, {user?.name || "អ្នកប្រើប្រាស់"}!
            </h1>
            <p className="text-blue-100 mt-1 text-sm font-medium">
              នេះជាបច្ចុប្បន្នភាពនៃការស្វែងរកការងាររបស់អ្នក
            </p>
          </div>
          <Link
            to="/seeker/profile"
            className="mt-4 md:mt-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 backdrop-blur-sm hover:bg-white/30 transition-all text-sm font-semibold"
          >
            <User className="w-4 h-4" />
            កែប្រែប្រវត្តិរូប
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Link
            key={stat.title}
            to={stat.link}
            className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-sm font-medium text-slate-500 mt-0.5">
                  {stat.title}
                </p>
              </div>
              <div
                className={`p-2.5 rounded-xl ${stat.bgColor} group-hover:scale-110 transition-transform`}
              >
                <stat.icon className={`w-5 h-5 ${stat.textColor}`} />
              </div>
            </div>
            <div className="mt-3 text-xs font-semibold text-blue-600 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
              មើលទាំងអស់
              <ArrowRight className="w-3 h-3" />
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">
              ពាក្យសុំការងារថ្មីៗ
            </h2>
            <Link
              to="/seeker/applications"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              មើលទាំងអស់ →
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium">មិនទាន់មានពាក្យសុំការងារនៅឡើយទេ</p>
              <Link
                to="/jobs"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 mt-2 inline-block"
              >
                ស្វែងរកការងារ →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentApplications.map((app) => {
                const badge = getStatusBadge(app.status);
                return (
                  <div
                    key={app.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-colors"
                  >
                    <div className="flex-1 min-w-0 pr-3">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {app.job?.title || "មិនស្គាល់តំណែងការងារ"}
                      </p>
                      <p className="text-xs text-slate-500 font-medium">
                        {app.job?.company?.name || "មិនស្គាល់ឈ្មោះក្រុមហ៊ុន"}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badge.style}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Saved Jobs */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">
              ការងារបានរក្សាទុក
            </h2>
            <Link
              to="/seeker/saved-jobs"
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              មើលទាំងអស់ →
            </Link>
          </div>

          {recentSavedJobs.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <Star className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm font-medium">មិនទាន់មានការងារដែលបានរក្សាទុកទេ</p>
              <Link
                to="/jobs"
                className="text-xs font-bold text-blue-600 hover:text-blue-700 mt-2 inline-block"
              >
                ស្វែងរកការងារ →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentSavedJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition-colors"
                >
                  <div className="flex-1 min-w-0 pr-3">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {job.title || "មិនស្គាល់តំណែងការងារ"}
                    </p>
                    <p className="text-xs text-slate-500 font-medium">
                      {job.company?.name || "មិនស្គាល់ឈ្មោះក្រុមហ៊ុន"}
                    </p>
                  </div>
                  <Link
                    to={`/jobs/${job.id}`}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 p-1 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    មើល
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h2 className="text-base font-bold text-slate-900 mb-4">
          សកម្មភាពរហ័ស
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/jobs"
            className="flex items-center gap-3 p-4 rounded-xl bg-blue-50/70 hover:bg-blue-100/80 transition-colors group"
          >
            <SearchIcon className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <p className="text-sm font-bold text-slate-900">ស្វែងរកការងារ</p>
              <p className="text-xs text-slate-500">រកឱកាសការងារថ្មីៗ</p>
            </div>
          </Link>
          <Link
            to="/seeker/resume"
            className="flex items-center gap-3 p-4 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/80 transition-colors group"
          >
            <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-bold text-slate-900">ធ្វើបច្ចុប្បន្នភាព CV</p>
              <p className="text-xs text-slate-500">រក្សាព័ត៌មានឱ្យទាន់សម័យ</p>
            </div>
          </Link>
          <Link
            to="/seeker/saved-jobs"
            className="flex items-center gap-3 p-4 rounded-xl bg-amber-50/70 hover:bg-amber-100/80 transition-colors group"
          >
            <Star className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-sm font-bold text-slate-900">ការងារបានរក្សាទុក</p>
              <p className="text-xs text-slate-500">ពិនិត្យមើលការងារចាស់ៗ</p>
            </div>
          </Link>
          <Link
            to="/seeker/profile"
            className="flex items-center gap-3 p-4 rounded-xl bg-purple-50/70 hover:bg-purple-100/80 transition-colors group"
          >
            <User className="w-5 h-5 text-purple-600 shrink-0" />
            <div>
              <p className="text-sm font-bold text-slate-900">ប្រវត្តិរូប</p>
              <p className="text-xs text-slate-500">កែប្រែព័ត៌មានផ្ទាល់ខ្លួន</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

// Search Icon Component
const SearchIcon = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="M21 21l-4.35-4.35" />
  </svg>
);

export default SeekerDashboard;