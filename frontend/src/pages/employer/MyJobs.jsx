import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { jobs } from "../../services/api";
import {
  Briefcase,
  MapPin,
  Users,
  Eye,
  Edit,
  Trash2,
  Clock,
  DollarSign,
  Plus,
  Filter,
  AlertCircle,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";
import EmptyState from "../../components/common/EmptyState";

const EmployerMyJobs = () => {
  const [jobList, setJobList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await jobs.getEmployerJobs();
      console.log("📋 Jobs response:", response.data);

      const data = response?.data?.data || response?.data || [];
      setJobList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError("Failed to load jobs. Please try again.");
      setJobList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("តើคุณពិតជាចង់លុបការងារនេះមែនទេ?")) return;
    try {
      await jobs.delete(id);
      toast.success("បានលុបការងារដោយជោគជ័យ");
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || "បរាជ័យក្នុងការលុបការងារ");
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await jobs.updateStatus(id, status);
      toast.success(`បានប្តូរស្ថានភាពការងារទៅជា ${status}`);
      fetchJobs();
    } catch (err) {
      toast.error(err.response?.data?.message || "បរាជ័យក្នុងការប្តូរស្ថានភាព");
    }
  };

  const filteredJobs =
    filter === "all"
      ? jobList
      : jobList.filter((job) => job?.status === filter);

  const statusOptions = [
    { value: "all", label: "ការងារទាំងអស់" },
    { value: "published", label: "បានផ្សាយ" },
    { value: "draft", label: "ព្រាង" },
    { value: "closed", label: "បានបិទ" },
    { value: "expired", label: "ផុតកំណត់" },
  ];

  if (loading) {
    return (
      <div className="font-['Kantumruy_Pro',sans-serif]">
        <link
          href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
          rel="stylesheet"
        />
        <Loading message="កំពុងទាញយកការងាររបស់អ្នក..." />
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
        <ErrorState message={error} onRetry={fetchJobs} />
      </div>
    );
  }

  return (
    <div className="space-y-8 font-['Kantumruy_Pro',sans-serif] text-slate-800">
      <link
        href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
        rel="stylesheet"
      />

      {/* Modern Header Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 rounded-3xl p-8 text-white shadow-xl shadow-emerald-950/10">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute right-1/3 -top-10 w-48 h-48 bg-teal-400/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-200 text-xs font-medium border border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ការគ្រប់គ្រងការងារ</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              ការងាររបស់ខ្ញុំ (My Jobs)
            </h1>
            <p className="text-emerald-100/80 text-sm max-w-xl">
              ការងារសរុបចំនួន {jobList.length} ដែលបានផុសនៅលើប្រព័ន្ធរបស់អ្នក។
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
      </div>

      {/* Modern Filter Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
              filter === opt.value
                ? "bg-emerald-900 text-white shadow-md shadow-emerald-950/10"
                : "bg-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {filteredJobs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-16 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mx-auto mb-4 border border-slate-100">
            <Briefcase className="w-8 h-8 text-slate-300 stroke-[1.5]" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">
            រកមិនឃើញការងារ
          </h3>
          <p className="text-slate-500 text-sm mb-6">
            {filter !== "all"
              ? "មិនមានការងារដែលមានស្ថានភាពនេះទេ"
              : "អ្នកមិនទាន់បានផុសការងារណាមួយនៅឡើយទេ"}
          </p>
          {filter !== "all" ? (
            <button
              onClick={() => setFilter("all")}
              className="text-xs font-semibold text-emerald-600 hover:underline"
            >
              បង្ហាញការងារទាំងអស់
            </button>
          ) : (
            <Link
              to="/employer/post-job"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-900 text-white text-xs font-semibold shadow-lg shadow-emerald-950/10 hover:bg-emerald-800 transition-all"
            >
              <Plus className="w-4 h-4" />
              ផុសការងារដំបូងរបស់អ្នក
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const appCount =
              job.applications_count || job.applications?.length || 0;

            return (
              <div
                key={job.id}
                className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-100 transition-all duration-300 p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-4">
                      <div className="p-3.5 rounded-2xl bg-emerald-50 text-emerald-600 shrink-0">
                        <Briefcase className="w-6 h-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-bold text-slate-900 truncate">
                          <Link
                            to={`/jobs/${job.id}`}
                            className="hover:text-emerald-600 transition-colors"
                          >
                            {job.title}
                          </Link>
                        </h3>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {job.location || "មិនមានទីតាំង"}
                          </span>
                          {job.salary_min && job.salary_max && (
                            <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                              <DollarSign className="w-3.5 h-3.5" />$
                              {job.salary_min} - ${job.salary_max}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100/60">
                            <Users className="w-3.5 h-3.5" />
                            {appCount} អ្នកដាក់ពាក្យ
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            បានផុស៖{" "}
                            {new Date(job.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <select
                      value={job.status}
                      onChange={(e) =>
                        handleStatusChange(job.id, e.target.value)
                      }
                      className={`text-xs font-medium px-3.5 py-2 rounded-xl border outline-none transition-all cursor-pointer ${
                        job.status === "published"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : job.status === "draft"
                            ? "border-slate-200 bg-slate-50 text-slate-700"
                            : "border-rose-200 bg-rose-50 text-rose-700"
                      }`}
                    >
                      <option value="published">បានផ្សាយ (Published)</option>
                      <option value="draft">ព្រាង (Draft)</option>
                      <option value="closed">បានបិទ (Closed)</option>
                      <option value="expired">ផុតកំណត់ (Expired)</option>
                    </select>

                    <Link
                      to={`/employer/jobs/${job.id}/edit`}
                      className="p-2.5 rounded-xl bg-slate-50 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 transition-colors border border-slate-100"
                      title="កែប្រែ"
                    >
                      <Edit className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/employer/applications?job=${job.id}`}
                      className="p-2.5 rounded-xl bg-slate-50 text-slate-600 hover:text-teal-600 hover:bg-teal-50 transition-colors border border-slate-100"
                      title="មើលអ្នកដាក់ពាក្យ"
                    >
                      <Users className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(job.id)}
                      className="p-2.5 rounded-xl bg-slate-50 text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-slate-100"
                      title="លុប"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default EmployerMyJobs;