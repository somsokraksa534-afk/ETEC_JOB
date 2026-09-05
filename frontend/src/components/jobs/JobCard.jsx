import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Clock,
  Building2,
  Bookmark,
  BookmarkCheck,
  Star,
  Users,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { savedJobs } from "../../services/api";
import toast from "react-hot-toast";

const JobCard = ({ job, featured = false, onSaveToggle }) => {
  const { isAuthenticated } = useAuth();
  const [isSaved, setIsSaved] = useState(job?.is_saved || false);
  const [imgError, setImgError] = useState(false);

  // Get company logo URL
  const getLogoUrl = () => {
    if (!job?.company) return null;
    if (job.company.logo_url) return job.company.logo_url;
    if (job.company.logo) {
      if (job.company.logo.startsWith("http")) return job.company.logo;
      if (job.company.logo.startsWith("/storage/")) return job.company.logo;
      return `http://localhost:8000/storage/${job.company.logo}`;
    }
    return null;
  };

  const logoUrl = getLogoUrl();

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error("សូមចូលប្រព័ន្ធដើម្បីរក្សាទុកការងារ");
      return;
    }

    try {
      if (isSaved) {
        await savedJobs.remove(job.id);
        setIsSaved(false);
        toast.success("បានដកចេញពីការងារដែលបានរក្សាទុក");
      } else {
        await savedJobs.save(job.id);
        setIsSaved(true);
        toast.success("បានរក្សាទុកការងារដោយជោគជ័យ");
      }
      if (onSaveToggle) onSaveToggle(job.id, !isSaved);
    } catch (error) {
      toast.error("បរាជ័យក្នុងការរក្សាទុកការងារ");
    }
  };

  const formatSalary = () => {
    if (job.salary_min && job.salary_max) {
      return `$${Number(job.salary_min).toLocaleString()} - $${Number(job.salary_max).toLocaleString()}`;
    }
    return "ប្រាក់ខែចរចា";
  };

  const getTimeAgo = (date) => {
    if (!date) return "ថ្មីៗ";
    const now = new Date();
    const diff = Math.floor((now - new Date(date)) / 1000 / 60 / 60);
    if (diff < 1) return "ទើបតែបន្ថែម";
    if (diff < 24) return `${diff} ម៉ោងមុន`;
    if (diff < 48) return "ម្សិលមិញ";
    return `${Math.floor(diff / 24)} ថ្ងៃមុន`;
  };

  return (
    <div
      className={`group relative bg-white rounded-3xl border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-[0_20px_40px_-10px_rgba(15,23,42,0.1)] hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 font-['Kantumruy_Pro',sans-serif] ${
        featured ? "ring-2 ring-blue-500/30" : ""
      }`}
    >
      {/* Featured Badge */}
      {featured && (
        <div className="absolute -top-3 -right-2 z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold shadow-md shadow-amber-500/30">
            <Star className="w-3.5 h-3.5 fill-white" />
            ការងារពិសេស
          </span>
        </div>
      )}

      {/* Save Button */}
      <button
        onClick={handleSave}
        className={`absolute top-4 right-4 w-9 h-9 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 shadow-sm flex items-center justify-center transition-all z-10 ${
          isSaved
            ? "text-blue-600 border-blue-200 bg-blue-50"
            : "text-slate-400 hover:text-blue-600"
        }`}
        aria-label={isSaved ? "លុបចេញពីបញ្ជីរក្សាទុក" : "រក្សាទុកការងារ"}
      >
        {isSaved ? (
          <BookmarkCheck className="w-4 h-4 text-blue-600" />
        ) : (
          <Bookmark className="w-4 h-4" />
        )}
      </button>

      <Link to={`/jobs/${job.id}`} className="block p-6">
        <div className="flex items-start gap-4">
          {/* Company Logo Well */}
          <div className="flex-shrink-0">
            <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 p-2 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-300 shadow-inner">
              {logoUrl && !imgError ? (
                <img
                  src={logoUrl}
                  alt={job.company?.name || "ក្រុមហ៊ុន"}
                  className="w-full h-full object-contain rounded-xl"
                  onError={() => setImgError(true)}
                />
              ) : (
                <Building2 className="w-6 h-6 text-blue-500" />
              )}
            </div>
          </div>

          {/* Job Info */}
          <div className="flex-1 min-w-0 pr-6">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
              {job.title}
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm font-medium truncate mt-0.5">
              {job.company?.name || "ក្រុមហ៊ុនទូទៅ"}
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mt-3.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 border border-blue-200/60 text-xs font-semibold text-blue-700">
                <Briefcase className="w-3 h-3 text-blue-600" />
                {job.job_type?.name || "ពេញម៉ោង"}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-600">
                <MapPin className="w-3 h-3 text-slate-500" />
                {job.location || "ភ្នំពេញ"}
              </span>
              {job.experience_level && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple-50 border border-purple-200/60 text-xs font-semibold text-purple-700">
                  <Users className="w-3 h-3 text-purple-600" />
                  {job.experience_level}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Footer info: Salary & Time */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200/70 text-xs font-bold text-emerald-700">
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            <span>{formatSalary()}</span>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>{getTimeAgo(job.created_at)}</span>
            <ArrowRight className="w-3.5 h-3.5 text-blue-600 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </div>
        </div>
      </Link>
    </div>
  );
};

export default JobCard;
