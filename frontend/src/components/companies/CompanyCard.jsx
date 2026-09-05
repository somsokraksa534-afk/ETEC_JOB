import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  MapPin,
  Users,
  Building2,
  Heart,
  Star,
  CheckCircle,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { companies } from "../../services/api";
import toast from "react-hot-toast";

const CompanyCard = ({ company, featured = false, onFollowToggle }) => {
  const { isAuthenticated, user } = useAuth();
  const [isFollowing, setIsFollowing] = useState(
    company?.is_following || false,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const averageRating = Number(company?.average_rating) || 0;
  const totalReviews = Number(company?.total_reviews) || 0;

  // Get logo URL
  const getLogoUrl = () => {
    if (!company) return null;
    if (company.logo_url) return company.logo_url;
    if (company.logo) {
      if (company.logo.startsWith("http")) return company.logo;
      if (company.logo.startsWith("/storage/")) return company.logo;
      return `http://localhost:8000/storage/${company.logo}`;
    }
    return null;
  };

  const logoUrl = getLogoUrl();

  const handleFollow = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error("សូមចូលប្រព័ន្ធដើម្បីតាមដានក្រុមហ៊ុន");
      return;
    }

    if (user?.role !== "seeker") {
      toast.error("មានតែអ្នកស្វែងរកការងារប៉ុណ្ណោះដែលអាចតាមដានក្រុមហ៊ុនបាន");
      return;
    }

    setIsLoading(true);
    try {
      if (isFollowing) {
        await companies.unfollow(company.id);
        setIsFollowing(false);
        toast.success("បានឈប់តាមដានក្រុមហ៊ុន");
      } else {
        await companies.follow(company.id);
        setIsFollowing(true);
        toast.success("បានតាមដានក្រុមហ៊ុន");
      }
      if (onFollowToggle) onFollowToggle();
    } catch (error) {
      if (
        error.response?.data?.message
          ?.toLowerCase()
          .includes("already following")
      ) {
        setIsFollowing(true);
      } else {
        toast.error(
          error.response?.data?.message || "មានបញ្ហាមិនប្រក្រតីបានកើតឡើង",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getCompanySizeLabel = (size) => {
    if (!size) return "មិនទាន់ដឹង";
    const sizeMap = {
      "1-10": "1-10 នាក់",
      "11-50": "11-50 នាក់",
      "51-200": "51-200 នាក់",
      "201-500": "201-500 នាក់",
      "501-1000": "501-1000 នាក់",
      "1000+": "1000+ នាក់",
    };
    return sizeMap[size] || size;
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
            ក្រុមហ៊ុនឆ្នើម
          </span>
        </div>
      )}

      {/* Follow Button */}
      {isAuthenticated && user?.role === "seeker" && (
        <button
          onClick={handleFollow}
          disabled={isLoading}
          className={`absolute top-4 right-4 w-9 h-9 rounded-xl bg-white hover:bg-slate-50 border border-slate-200/80 shadow-sm flex items-center justify-center transition-all z-10 ${
            isFollowing
              ? "text-rose-500 border-rose-200 bg-rose-50"
              : "text-slate-400 hover:text-rose-500"
          } disabled:opacity-50`}
          aria-label={isFollowing ? "ឈប់តាមដានក្រុមហ៊ុន" : "តាមដានក្រុមហ៊ុន"}
        >
          <Heart className={`w-4 h-4 ${isFollowing ? "fill-rose-500" : ""}`} />
        </button>
      )}

      <Link to={`/companies/${company.id}`} className="block p-6">
        <div className="flex items-start gap-4">
          {/* Logo Frame */}
          <div className="flex-shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 p-2.5 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-300 shadow-inner">
              {logoUrl && !imgError ? (
                <img
                  src={logoUrl}
                  alt={company.name}
                  className="w-full h-full object-contain rounded-xl"
                  onError={() => setImgError(true)}
                />
              ) : (
                <Building2 className="w-8 h-8 text-blue-500" />
              )}
            </div>
          </div>

          <div className="flex-1 min-w-0 pr-6">
            <div className="flex items-start justify-between gap-2">
              <div className="truncate">
                <h3 className="text-base sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                  {company.name}
                </h3>
                {company.industry && (
                  <p className="text-xs sm:text-sm font-semibold text-blue-600 truncate">
                    {company.industry}
                  </p>
                )}
              </div>

              {averageRating > 0 && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-amber-700 shrink-0">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  <span>{averageRating.toFixed(1)}</span>
                  {totalReviews > 0 && (
                    <span className="text-slate-400 font-normal">
                      ({totalReviews})
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Meta Tags */}
            <div className="flex flex-wrap gap-2 mt-3 text-xs">
              {company.city && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 font-semibold">
                  <MapPin className="w-3 h-3 text-slate-500" />
                  {company.city}
                </span>
              )}
              {company.company_size && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-600 font-semibold">
                  <Users className="w-3 h-3 text-slate-500" />
                  {getCompanySizeLabel(company.company_size)}
                </span>
              )}
            </div>

            {company.description && (
              <p className="text-xs sm:text-sm text-slate-500 mt-2.5 line-clamp-2 leading-relaxed font-normal">
                {company.description}
              </p>
            )}

            {/* Bottom Info */}
            <div className="flex flex-wrap items-center gap-2.5 mt-4 pt-3 border-t border-slate-100">
              {company.jobs_count !== undefined && company.jobs_count > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-bold text-blue-700">
                  <Briefcase className="w-3 h-3 text-blue-600" />
                  {company.jobs_count} ឱកាសការងារ
                </span>
              )}
              {company.status === "approved" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                  <CheckCircle className="w-3 h-3 text-emerald-600" />
                  បានផ្ទៀងផ្ទាត់
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-1.5 mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-blue-600 group-hover:text-blue-700 transition-colors">
          <span>មើលព័ត៌មានលម្អិត</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </div>
      </Link>
    </div>
  );
};

export default CompanyCard;
