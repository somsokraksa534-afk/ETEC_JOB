import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Briefcase,
  Building2,
  TrendingUp,
  ArrowRight,
  UserCheck,
  Clock,
  AlertCircle,
  Activity,
  Sparkles,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { users, jobs, companies } from "../../services/api";
import api from "../../services/api";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";

// Dynamic Google Font Injection (Kantumruy Pro)
if (typeof document !== "undefined") {
  const fontId = "google-font-kantumruy-pro";
  if (!document.getElementById(fontId)) {
    const link = document.createElement("link");
    link.id = fontId;
    link.rel = "stylesheet";
    link.href =
      "https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap";
    document.head.appendChild(link);
  }
}

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCompanies: 0,
    totalJobs: 0,
    totalApplications: 0,
    pendingCompanies: 0,
    pendingJobs: 0,
    activeUsers: 0,
    newUsers: 0,
  });
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentCompanies, setRecentCompanies] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const extractData = (response) => {
    if (!response) return [];
    if (Array.isArray(response)) return response;
    const resData = response.data;
    if (Array.isArray(resData)) return resData;
    if (Array.isArray(resData?.data)) return resData.data;
    if (Array.isArray(resData?.data?.data)) return resData.data.data;
    return [];
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [usersRes, jobsRes, companiesRes, appsRes] = await Promise.all([
        users.getAll().catch(() => ({ data: [] })),
        jobs.getAll().catch(() => ({ data: [] })),
        companies.getAll().catch(() => ({ data: [] })),
        api.get("/admin/applications").catch(() => ({ data: [] })),
      ]);

      const userList = extractData(usersRes);
      const jobList = extractData(jobsRes);
      const companyList = extractData(companiesRes);
      const appList = extractData(appsRes);

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);

      setStats({
        totalUsers: userList.length,
        totalCompanies: companyList.length,
        totalJobs: jobList.length,
        totalApplications: appList.length,
        pendingCompanies: companyList.filter((c) => c?.status === "pending")
          .length,
        pendingJobs: jobList.filter(
          (j) => j?.status === "pending" || j?.status === "draft",
        ).length,
        activeUsers: userList.filter((u) => u?.status === "active").length,
        newUsers: userList.filter(
          (u) => u?.created_at && new Date(u.created_at) > weekAgo,
        ).length,
      });

      setRecentUsers(userList.slice(0, 4));
      setRecentJobs(jobList.slice(0, 4));
      setRecentCompanies(companyList.slice(0, 4));
    } catch (err) {
      console.error("❌ Error fetching dashboard data:", err);
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Explicit Tailwind Class Maps to resolve purge issues
  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      bgColor: "bg-blue-50/80 hover:bg-blue-100/80",
      iconBg: "bg-blue-500",
      textColor: "text-blue-600",
      borderColor: "border-blue-100",
      link: "/admin/users",
    },
    {
      title: "Companies",
      value: stats.totalCompanies,
      icon: Building2,
      bgColor: "bg-emerald-50/80 hover:bg-emerald-100/80",
      iconBg: "bg-emerald-500",
      textColor: "text-emerald-600",
      borderColor: "border-emerald-100",
      link: "/admin/companies",
    },
    {
      title: "Jobs Posted",
      value: stats.totalJobs,
      icon: Briefcase,
      bgColor: "bg-purple-50/80 hover:bg-purple-100/80",
      iconBg: "bg-purple-500",
      textColor: "text-purple-600",
      borderColor: "border-purple-100",
      link: "/admin/jobs",
    },
    {
      title: "Applications",
      value: stats.totalApplications,
      icon: TrendingUp,
      bgColor: "bg-amber-50/80 hover:bg-amber-100/80",
      iconBg: "bg-amber-500",
      textColor: "text-amber-600",
      borderColor: "border-amber-100",
      link: "/admin/applications",
    },
  ];

  if (loading) {
    return <Loading message="Loading dashboard metrics..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchDashboardData} />;
  }

  return (
    <div
      className="space-y-8 p-1 sm:p-2 antialiased text-slate-800"
      style={{ fontFamily: "'Kantumruy Pro', sans-serif" }}
    >
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-blue-700 p-8 text-white shadow-xl shadow-indigo-950/10 border border-slate-800">
        <div className="absolute -right-12 -bottom-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/3 -top-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-medium text-blue-200 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>Admin Management Console</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Platform Overview
            </h1>
            <p className="text-slate-300 mt-2 text-sm sm:text-base max-w-xl font-light">
              Real-time portal performance, user acquisition metrics, and
              submission approvals.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-800/60 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10 self-start md:self-auto">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-slate-200">
                System Status
              </span>
              <span className="text-xs text-emerald-400 font-medium">
                All systems operational
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat) => (
          <Link
            key={stat.title}
            to={stat.link}
            className="group relative bg-white/80 backdrop-blur-sm rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-slate-100 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                  {stat.title}
                </span>
                <div
                  className={`p-3 rounded-2xl text-white ${stat.iconBg} shadow-md shadow-slate-200 group-hover:scale-110 transition-transform duration-300`}
                >
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {stat.value.toLocaleString()}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-blue-600 transition-colors">
              <span>View details</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
            </div>
          </Link>
        ))}
      </div>

      {/* Secondary Quick-Status Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Active Users</p>
            <p className="text-lg font-bold text-slate-900">
              {stats.activeUsers}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">
              Pending Companies
            </p>
            <p className="text-lg font-bold text-amber-600">
              {stats.pendingCompanies}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-orange-50 text-orange-600 shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">Pending Jobs</p>
            <p className="text-lg font-bold text-orange-600">
              {stats.pendingJobs}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600 shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400">New Users (7d)</p>
            <p className="text-lg font-bold text-blue-600">{stats.newUsers}</p>
          </div>
        </div>
      </div>

      {/* Activity Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Users */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Users className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  Recent Users
                </h2>
              </div>
              <Link
                to="/admin/users"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
              >
                View all <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            {recentUsers.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                No recent users
              </div>
            ) : (
              <div className="space-y-3">
                {recentUsers.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50/80 transition-colors border border-transparent hover:border-slate-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0">
                        {user.name?.charAt(0)?.toUpperCase() || "U"}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full capitalize shrink-0 ${
                        user.status === "active"
                          ? "bg-emerald-50 text-emerald-600 border border-emerald-200/60"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {user.status || "inactive"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Jobs */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
                  <Briefcase className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  Recent Jobs
                </h2>
              </div>
              <Link
                to="/admin/jobs"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
              >
                View all <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            {recentJobs.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                No recent job listings
              </div>
            ) : (
              <div className="space-y-3">
                {recentJobs.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50/80 transition-colors border border-transparent hover:border-slate-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-xl bg-purple-50 text-purple-600 shrink-0">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {job.title}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {job.company?.name || "Unassigned"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full capitalize shrink-0 ${
                        job.status === "published"
                          ? "bg-emerald-50 text-emerald-600 border border-emerald-200/60"
                          : "bg-amber-50 text-amber-600 border border-amber-200/60"
                      }`}
                    >
                      {job.status || "draft"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Companies */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                  <Building2 className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  Recent Companies
                </h2>
              </div>
              <Link
                to="/admin/companies"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
              >
                View all <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            {recentCompanies.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm">
                No companies registered
              </div>
            ) : (
              <div className="space-y-3">
                {recentCompanies.map((company) => (
                  <div
                    key={company.id}
                    className="flex items-center justify-between p-3 rounded-2xl hover:bg-slate-50/80 transition-colors border border-transparent hover:border-slate-100"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 truncate">
                          {company.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {company.industry || "General Industry"}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full capitalize shrink-0 ${
                        company.status === "approved"
                          ? "bg-emerald-50 text-emerald-600 border border-emerald-200/60"
                          : "bg-amber-50 text-amber-600 border border-amber-200/60"
                      }`}
                    >
                      {company.status || "pending"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
