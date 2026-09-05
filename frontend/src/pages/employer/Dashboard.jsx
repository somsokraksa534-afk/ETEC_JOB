import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Briefcase,
  Users,
  Eye,
  ArrowRight,
  Building2,
  Plus,
  FileText,
  UserCheck,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { jobs, applications, companies } from "../../services/api";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    jobs: 0,
    applications: 0,
    views: 0,
    shortlisted: 0,
  });
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [jobsRes, appsRes, companyRes] = await Promise.all([
        jobs.getEmployerJobs().catch(() => ({ data: { data: [] } })),
        applications.getEmployerApplications().catch(() => ({ data: { data: [] } })),
        companies.getEmployerCompany().catch(() => ({ data: { data: null } })),
      ]);

      const rawJobs = jobsRes?.data?.data;
      const rawApps = appsRes?.data?.data;
      const jobList = Array.isArray(rawJobs)
        ? rawJobs
        : Array.isArray(rawJobs?.data)
        ? rawJobs.data
        : [];
      const appList = Array.isArray(rawApps)
        ? rawApps
        : Array.isArray(rawApps?.data)
        ? rawApps.data
        : [];
      const companyData = companyRes?.data?.data || null;

      setStats({
        jobs: jobList.length,
        applications: appList.length,
        views: jobList.reduce((sum, job) => sum + (Number(job.views) || 0), 0),
        shortlisted: appList.filter((a) => a.status === "shortlisted").length,
      });

      setRecentJobs(jobList.slice(0, 3));
      setRecentApplications(appList.slice(0, 3));
      setCompany(companyData);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("បរាជ័យក្នុងការទាញយកទិន្នន័យផ្ទាំងគ្រប់គ្រង។ សូមព្យាយាមម្តងទៀត។");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: "bg-amber-50 text-amber-700 border border-amber-200/60",
      reviewing: "bg-sky-50 text-sky-700 border border-sky-200/60",
      shortlisted: "bg-purple-50 text-purple-700 border border-purple-200/60",
      interview: "bg-indigo-50 text-indigo-700 border border-indigo-200/60",
      accepted: "bg-emerald-50 text-emerald-700 border border-emerald-200/60",
      rejected: "bg-rose-50 text-rose-700 border border-rose-200/60",
    };
    return (
      badges[status] || "bg-slate-50 text-slate-700 border border-slate-200/60"
    );
  };

  const statCards = [
    {
      title: "ការងារសកម្ម",
      value: stats.jobs,
      icon: Briefcase,
      color: "from-emerald-500/10 to-teal-500/10 text-emerald-600",
      iconBg: "bg-emerald-50",
      link: "/employer/jobs",
    },
    {
      title: "ពាក្យសុំការងារ",
      value: stats.applications,
      icon: Users,
      color: "from-teal-500/10 to-cyan-500/10 text-teal-600",
      iconBg: "bg-teal-50",
      link: "/employer/applications",
    },
    {
      title: "ចំនួនអ្នកមើលសរុប",
      value: stats.views,
      icon: Eye,
      color: "from-emerald-500/10 to-emerald-600/10 text-emerald-700",
      iconBg: "bg-emerald-50",
      link: "/employer/jobs",
    },
    {
      title: "បានជាប់ឈ្មោះបម្រុង",
      value: stats.shortlisted,
      icon: UserCheck,
      color: "from-cyan-500/10 to-teal-500/10 text-cyan-600",
      iconBg: "bg-cyan-50",
      link: "/employer/applications",
    },
  ];

  if (loading) {
    return (
      <div className="font-['Kantumruy_Pro',sans-serif]">
        <link
          href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
          rel="stylesheet"
        />
        <Loading message="កំពុងទាញយកទិន្នន័យផ្ទាំងគ្រប់គ្រង..." />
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
        <ErrorState message={error} onRetry={fetchDashboardData} />
      </div>
    );
  }

  return (
    <div className="space-y-8 font-['Kantumruy_Pro',sans-serif] text-slate-800">
      <link
        href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
        rel="stylesheet"
      />

      {/* Modern Hero Welcome Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 rounded-3xl p-8 text-white shadow-xl shadow-emerald-950/10">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute right-1/3 -top-10 w-48 h-48 bg-teal-400/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-200 text-xs font-medium border border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ផ្ទាំងគ្រប់គ្រងអាជីវកម្ម</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              សូមស្វាគមន៍ការត្រឡប់មកវិញ, {user?.name}!
            </h1>
            <p className="text-emerald-100/80 text-sm max-w-xl">
              นี่ជាសកម្មភាពទាក់ទងនឹងការផ្សព្វផ្សាយការងារ
              និងការគ្រប់គ្រងបេក្ខជនរបស់អ្នកនៅថ្ងៃនេះ។
            </p>
          </div>

          <Link
            to="/employer/post-job"
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-white text-emerald-900 font-medium hover:bg-emerald-50 transition-all shadow-lg shadow-black/5 hover:scale-[1.02] active:scale-[0.98] text-sm group"
          >
            <Plus className="w-4 h-4 transition-transform group-hover:rotate-90 duration-300" />
            ផុសការងារថ្មី
          </Link>
        </div>

        {/* Company Status Bar */}
        {company ? (
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/10">
                <Building2 className="w-5 h-5 text-emerald-200" />
              </div>
              <div>
                <p className="text-xs text-emerald-200/70 font-medium">
                  ក្រុមហ៊ុន
                </p>
                <p className="text-sm font-semibold text-white">
                  {company.name}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-emerald-200/70">ស្ថានភាពគណនី៖</span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md border ${
                  company.status === "approved"
                    ? "bg-emerald-500/20 text-emerald-200 border-emerald-500/30"
                    : "bg-amber-500/20 text-amber-200 border-amber-500/30"
                }`}
              >
                {company.status === "approved"
                  ? "✓ បានអនុម័តរួចរាល់"
                  : company.status || "កំពុងរង់ចាំការពិនិត្យ"}
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-emerald-800/40 p-4 rounded-2xl border border-emerald-500/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 flex items-center justify-center text-amber-300">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">មិនទាន់មានព័ត៌មានក្រុមហ៊ុននៅឡើយទេ</h4>
                <p className="text-xs text-emerald-200/80">សូមបង្កើតព័ត៌មានក្រុមហ៊ុនរបស់អ្នកដើម្បីចាប់ផ្តើមប្រកាសការងារ</p>
              </div>
            </div>
            <Link
              to="/employer/company"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors shadow-sm"
            >
              បង្កើតក្រុមហ៊ុនឥឡូវនេះ
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Modern Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat) => (
          <Link
            key={stat.title}
            to={stat.link}
            className="group relative bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-100 transition-all duration-300 overflow-hidden flex flex-col justify-between"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-bl-full pointer-events-none transition-transform group-hover:scale-110"></div>

            <div className="flex items-start justify-between mb-4">
              <div
                className={`p-3 rounded-2xl ${stat.iconBg} transition-transform group-hover:scale-110 duration-300`}
              >
                <stat.icon
                  className={`w-6 h-6 ${stat.color.split(" ").pop()}`}
                />
              </div>
              <span className="inline-flex items-center text-xs font-medium text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 duration-300">
                មើលលម្អិត <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </span>
            </div>

            <div>
              <h3 className="text-3xl font-bold tracking-tight text-slate-900 mb-1">
                {stat.value}
              </h3>
              <p className="text-sm font-medium text-slate-500">{stat.title}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Jobs */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <h2 className="text-lg font-bold text-slate-900">
                  ការងារថ្មីៗ
                </h2>
              </div>
              <Link
                to="/employer/jobs"
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors inline-flex items-center gap-1"
              >
                មើលទាំងអស់ <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentJobs.length === 0 ? (
              <div className="text-center py-12 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <Briefcase className="w-10 h-10 mx-auto mb-3 text-slate-300 stroke-[1.5]" />
                <p className="text-sm font-medium text-slate-600">
                  មិនទាន់មានការងារត្រូវបានផុសនៅឡើយទេ
                </p>
                <Link
                  to="/employer/post-job"
                  className="mt-3 inline-flex items-center text-xs font-semibold text-emerald-600 hover:underline"
                >
                  + ផុសការងារដំបូងរបស់អ្នក
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentJobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/60 hover:bg-emerald-50/40 border border-slate-100 transition-all duration-200 group"
                  >
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-emerald-900 transition-colors">
                        {job.title}
                      </p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-xs text-slate-500 font-medium">
                          📍 {job.location || "មិនមានទីតាំង"}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                            job.status === "published"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                              : job.status === "draft"
                                ? "bg-slate-100 text-slate-600 border border-slate-200/60"
                                : "bg-rose-50 text-rose-700 border border-rose-200/60"
                          }`}
                        >
                          {job.status === "published"
                            ? "បានផ្សាយ"
                            : job.status === "draft"
                              ? "ព្រាង"
                              : job.status}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-semibold text-slate-700 bg-white px-3 py-1.5 rounded-xl border border-slate-100 shadow-2xs">
                        {job.applications_count || 0} អ្នកដាក់ពាក្យ
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Applications */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                <h2 className="text-lg font-bold text-slate-900">
                  ពាក្យសុំការងារថ្មីៗ
                </h2>
              </div>
              <Link
                to="/employer/applications"
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors inline-flex items-center gap-1"
              >
                មើលទាំងអស់ <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <div className="text-center py-12 text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <Users className="w-10 h-10 mx-auto mb-3 text-slate-300 stroke-[1.5]" />
                <p className="text-sm font-medium text-slate-600">
                  មិនទាន់មានពាក្យសុំការងារនៅឡើយទេ
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentApplications.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/60 hover:bg-emerald-50/40 border border-slate-100 transition-all duration-200 group"
                  >
                    <div className="flex-1 min-w-0 pr-4">
                      <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-emerald-900 transition-colors">
                        {app.user?.name || "បេក្ខជន"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 truncate">
                        បានដាក់ពាក្យទៅកាន់៖{" "}
                        <span className="font-medium text-slate-700">
                          {app.job?.title}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-medium px-3 py-1 rounded-full shrink-0 ${getStatusBadge(
                        app.status,
                      )} capitalize`}
                    >
                      {app.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modern Quick Actions Grid */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-5">សកម្មភាពរហ័ស</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/employer/post-job"
            className="group flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50/80 hover:bg-emerald-50/80 border border-slate-100 transition-all duration-300"
          >
            <div className="p-2.5 rounded-xl bg-white text-emerald-600 shadow-xs group-hover:scale-110 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 group-hover:text-emerald-900">
                ផុសការងារ
              </p>
              <p className="text-[11px] text-slate-500">បង្កើតបញ្ជីថ្មី</p>
            </div>
          </Link>

          <Link
            to="/employer/jobs"
            className="group flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50/80 hover:bg-teal-50/80 border border-slate-100 transition-all duration-300"
          >
            <div className="p-2.5 rounded-xl bg-white text-teal-600 shadow-xs group-hover:scale-110 transition-transform">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 group-hover:text-teal-900">
                ការងាររបស់ខ្ញុំ
              </p>
              <p className="text-[11px] text-slate-500">គ្រប់គ្រងបញ្ជី</p>
            </div>
          </Link>

          <Link
            to="/employer/applications"
            className="group flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50/80 hover:bg-emerald-50/80 border border-slate-100 transition-all duration-300"
          >
            <div className="p-2.5 rounded-xl bg-white text-emerald-700 shadow-xs group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 group-hover:text-emerald-900">
                អ្នកដាក់ពាក្យ
              </p>
              <p className="text-[11px] text-slate-500">ពិនិត្យបេក្ខជន</p>
            </div>
          </Link>

          <Link
            to="/employer/company"
            className="group flex items-center gap-3.5 p-4 rounded-2xl bg-slate-50/80 hover:bg-teal-50/80 border border-slate-100 transition-all duration-300"
          >
            <div className="p-2.5 rounded-xl bg-white text-teal-700 shadow-xs group-hover:scale-110 transition-transform">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 group-hover:text-teal-900">
                ក្រុមហ៊ុន
              </p>
              <p className="text-[11px] text-slate-500">កែប្រែប្រវត្តិរូប</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
