import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { savedJobs } from "../../services/api";
import {
  Star,
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Trash2,
  Eye,
  Building2,
  BookmarkCheck,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import Loading from "../../components/common/Loading";
import ErrorState from "../../components/common/ErrorState";
import EmptyState from "../../components/common/EmptyState";
import toast from "react-hot-toast";

const SavedJobs = () => {
  const [savedList, setSavedList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await savedJobs.getAll();
      const rawData = response?.data?.data;
      const list = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
        ? rawData.data
        : [];
      setSavedList(list);
    } catch (err) {
      console.error("Error fetching saved jobs:", err);
      setError("មិនអាចទាញយកការងារដែលបានរក្សាទុកបានទេ។ សូមព្យាយាមម្តងទៀត។");
      setSavedList([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (jobId) => {
    if (!window.confirm("តើអ្នកប្រាកដជាចង់លុបការងារនេះចេញពីបញ្ជីរក្សាទុកមែនទេ?"))
      return;
    try {
      await savedJobs.unsave(jobId);
      toast.success("បានលុបការងារចេញពីបញ្ជីរក្សាទុកជោគជ័យ");
      setSavedList(savedList.filter((job) => job.id !== jobId));
    } catch (err) {
      toast.error("បរាជ័យក្នុងការលុបការងារ");
    }
  };

  if (loading) {
    return <Loading message="កំពុងទាញយកការងារដែលបានរក្សាទុក..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchSavedJobs} />;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            ការងារដែលបានរក្សាទុក
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60">
              <Sparkles className="w-3 h-3 text-amber-500" />
              {savedList.length} ការងារ
            </span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            ពិនិត្យមើល និងដាក់ពាក្យសុំការងារที่คุณបានរក្សាទុកសម្រាប់ពេលក្រោយ
          </p>
        </div>
      </div>

      {/* Empty State */}
      {savedList.length === 0 ? (
        <EmptyState
          title="មិនទាន់មានការងារដែលបានរក្សាទុក"
          description="ចាប់ផ្តើមរក្សាទុកការងារដែលអ្នកចាប់អារម្មណ៍ ដើម្បីងាយស្រួលពិនិត្យឡើងវិញនៅពេលក្រោយ"
          icon={BookmarkCheck}
          actionText="ស្វែងរកការងារឥឡូវនេះ"
          onAction={() => (window.location.href = "/jobs")}
        />
      ) : (
        /* Saved Jobs Cards Container */
        <div className="space-y-4">
          {savedList.map((job) => (
            <div
              key={job.id}
              className="group bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 transition-all duration-200 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-100"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-4">
                    {/* Icon Container */}
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                      <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                        <Link to={`/jobs/${job.id}`}>{job.title}</Link>
                      </h3>

                      <div className="flex items-center gap-1.5 text-slate-600 font-medium text-sm">
                        <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                        <Link
                          to={`/companies/${job.company?.id}`}
                          className="hover:text-blue-600 transition-colors truncate"
                        >
                          {job.company?.name || "ក្រុមហ៊ុនមិនបានប្រាប់ឈ្មោះ"}
                        </Link>
                      </div>

                      {/* Meta Tags */}
                      <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pt-1 text-xs font-semibold text-slate-500">
                        {job.location && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {job.location}
                          </span>
                        )}

                        {job.salary_min && job.salary_max && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-100">
                            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                            ${job.salary_min} - ${job.salary_max}
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Clock className="w-3.5 h-3.5" />
                          បានរក្សាទុក៖{" "}
                          {new Date(
                            job.pivot?.created_at || job.created_at
                          ).toLocaleDateString("km-KH", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions Toolbar */}
                <div className="flex items-center gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 justify-end">
                  <Link
                    to={`/jobs/${job.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white font-semibold text-sm transition-all duration-200"
                  >
                    <Eye className="w-4 h-4" />
                    <span>មើលលម្អិត</span>
                  </Link>

                  <button
                    onClick={() => handleUnsave(job.id)}
                    className="p-2.5 rounded-2xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="លុបចេញពីបញ្ជីរក្សាទុក"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Skill Badges */}
              {job.skills && job.skills.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                  {job.skills.slice(0, 5).map((skill) => (
                    <span
                      key={skill.id}
                      className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-600 text-xs font-semibold"
                    >
                      {skill.name}
                    </span>
                  ))}
                  {job.skills.length > 5 && (
                    <span className="px-2.5 py-1 rounded-xl bg-slate-100 text-slate-500 text-xs font-semibold">
                      +{job.skills.length - 5} ទៀត
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;