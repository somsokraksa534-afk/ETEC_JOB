import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { companies, reviews } from "../services/api";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";
import Loading from "../components/common/Loading";
import ErrorState from "../components/common/ErrorState";
import {
  Building2,
  MapPin,
  Users,
  Briefcase,
  Globe,
  Mail,
  Phone,
  Star,
  ArrowLeft,
  ExternalLink,
  Clock,
  DollarSign,
  PenLine,
  X,
  MessageSquare,
  Sparkles,
} from "lucide-react";

const CompanyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Review states
  const [reviewList, setReviewList] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: "",
    comment: "",
  });

  // Dynamically load Kantumruy Pro from Google Fonts
  useEffect(() => {
    const fontId = "kantumruy-pro-font";
    if (!document.getElementById(fontId)) {
      const link = document.createElement("link");
      link.id = fontId;
      link.href =
        "https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    fetchCompany();
    fetchReviews();
  }, [id]);

  const fetchCompany = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await companies.getById(id);
      const data = response?.data?.data || response?.data;
      setCompany(data);
      if (data) {
        if (data.average_rating !== undefined && data.average_rating !== null) {
          setAverageRating(Number(data.average_rating));
        }
        if (data.total_reviews !== undefined && data.total_reviews !== null) {
          setTotalReviews(Number(data.total_reviews));
        }
        if (Array.isArray(data.reviews) && data.reviews.length > 0) {
          setReviewList(data.reviews);
        }
      }
    } catch (err) {
      console.error("Error fetching company:", err);
      setError(
        "បរាជ័យក្នុងការទាញយកព័ត៌មានលម្អិតអំពីក្រុមហ៊ុន។ សូមព្យាយាមម្តងទៀត។",
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviews.getByCompany(id);
      const raw = response?.data?.data || response?.data;
      let list = [];
      if (Array.isArray(raw)) {
        list = raw;
      } else if (Array.isArray(raw?.reviews?.data)) {
        list = raw.reviews.data;
      } else if (Array.isArray(raw?.reviews)) {
        list = raw.reviews;
      } else if (Array.isArray(raw?.data)) {
        list = raw.data;
      }
      setReviewList(list);
      const avg =
        raw?.average_rating !== undefined
          ? Number(raw.average_rating)
          : list.length > 0
          ? Number(
              (
                list.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
                list.length
              ).toFixed(1),
            )
          : 0;
      setAverageRating(avg);
      setTotalReviews(
        raw?.total_reviews !== undefined ? Number(raw.total_reviews) : list.length,
      );
    } catch (err) {
      console.warn("Could not load reviews for company:", err);
    }
  };

  const handleOpenReviewModal = () => {
    if (!isAuthenticated) {
      toast.error("សូមចូលប្រព័ន្ធដើម្បីវាយតម្លៃក្រុមហ៊ុន");
      navigate("/login");
      return;
    }
    if (user?.role !== "seeker") {
      toast.error("មានតែអ្នកស្វែងរកការងារប៉ុណ្ណោះដែលអាចវាយតម្លៃក្រុមហ៊ុនបាន");
      return;
    }
    setReviewForm({ rating: 5, title: "", comment: "" });
    setShowReviewModal(true);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) {
      toast.error("សូមបញ្ចូលមតិយោបល់របស់អ្នក");
      return;
    }

    setSubmittingReview(true);
    try {
      await reviews.create({
        company_id: Number(id),
        rating: reviewForm.rating,
        title: reviewForm.title.trim() || null,
        comment: reviewForm.comment.trim(),
      });
      toast.success("បានផ្ញើការវាយតម្លៃដោយជោគជ័យ!");
      setShowReviewModal(false);
      setReviewForm({ rating: 5, title: "", comment: "" });
      fetchReviews();
      fetchCompany();
    } catch (err) {
      toast.error(
        err.response?.data?.message || "បរាជ័យក្នុងការផ្ញើការវាយតម្លៃ",
      );
    } finally {
      setSubmittingReview(false);
    }
  };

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

  // ✅ Get published jobs (accounting for end-of-day deadline and active status)
  const publishedJobs =
    company?.jobs?.filter((job) => {
      const isPublished =
        !job.status || job.status === "published" || job.status === "active";
      if (!isPublished) return false;
      if (!job.deadline) return true;
      const deadline = new Date(job.deadline);
      deadline.setHours(23, 59, 59, 999);
      return deadline >= new Date();
    }) || [];

  if (loading) {
    return <Loading message="កំពុងផ្ទុកព័ត៌មានក្រុមហ៊ុន..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchCompany} />;
  }

  if (!company) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center font-['Kantumruy_Pro',sans-serif]">
        <div className="text-center bg-slate-50 border border-slate-200 p-8 rounded-3xl max-w-sm w-full mx-4">
          <Building2 className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900">
            មិនរកឃើញក្រុមហ៊ុនឡើយ
          </h2>
          <Link
            to="/companies"
            className="inline-flex items-center gap-2 mt-6 text-blue-600 hover:text-blue-700 font-semibold text-sm bg-blue-50 px-4 py-2 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> ត្រឡប់ទៅទំព័រក្រុមហ៊ុន
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen text-slate-800 py-10 px-4 sm:px-6 lg:px-8 font-['Kantumruy_Pro',sans-serif]">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Navigation Back Link */}
        <Link
          to="/companies"
          className="bg-white hover:bg-slate-50 border border-slate-200/90 shadow-sm inline-flex items-center gap-2 text-sm font-semibold text-slate-700 px-4 py-2.5 rounded-xl transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          ត្រឡប់ទៅទំព័រក្រុមហ៊ុន
        </Link>

        <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8 space-y-8">
          {/* Company Header */}
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <div className="w-24 h-24 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-center shrink-0 overflow-hidden p-2 relative">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={company.name}
                  className="w-full h-full object-contain rounded-xl"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    const fallback = e.currentTarget.parentElement?.querySelector(".logo-fallback-icon");
                    if (fallback) fallback.classList.remove("hidden");
                  }}
                />
              ) : null}
              <div className={`logo-fallback-icon flex items-center justify-center w-full h-full ${logoUrl ? "hidden" : ""}`}>
                <Building2 className="w-10 h-10 text-slate-400" />
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {company.name}
              </h1>
              {company.industry && (
                <p className="text-blue-600 font-bold text-sm sm:text-base">
                  {company.industry}
                </p>
              )}
              <div className="flex flex-wrap gap-2 pt-2 text-xs sm:text-sm text-slate-600">
                {company.city && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/80 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    {company.city}
                    {company.country && `, ${company.country}`}
                  </span>
                )}
                {company.company_size && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200/80 font-medium">
                    <Users className="w-3.5 h-3.5 text-indigo-600" />
                    បុគ្គលិក {company.company_size} នាក់
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200/80 font-semibold">
                  <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                  ឱកាសការងារ {publishedJobs.length} កន្លែង
                </span>
                {totalReviews > 0 && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 text-amber-700 border border-amber-200/80 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {averageRating} ({totalReviews} មតិ)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Company Description */}
          {company.description && (
            <div className="pt-6 border-t border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-3">
                អំពីក្រុមហ៊ុន
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base whitespace-pre-line font-normal">
                {company.description}
              </p>
            </div>
          )}

          {/* Contact Info */}
          {(company.email || company.phone || company.website) && (
            <div className="pt-6 border-t border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                ព័ត៌មានទំនាក់ទំនង
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {company.email && (
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-sm">
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                      <Mail className="w-4 h-4 shrink-0" />
                    </div>
                    <a
                      href={`mailto:${company.email}`}
                      className="text-slate-700 hover:text-blue-600 truncate transition-colors font-semibold"
                    >
                      {company.email}
                    </a>
                  </div>
                )}
                {company.phone && (
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-sm">
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                      <Phone className="w-4 h-4 shrink-0" />
                    </div>
                    <a
                      href={`tel:${company.phone}`}
                      className="text-slate-700 hover:text-blue-600 transition-colors font-semibold"
                    >
                      {company.phone}
                    </a>
                  </div>
                )}
                {company.website && (
                  <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-sm">
                    <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                      <Globe className="w-4 h-4 shrink-0" />
                    </div>
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 font-bold inline-flex items-center gap-1 truncate"
                    >
                      ចូលមើលគេហទំព័រ
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Open Positions */}
          <div className="pt-6 border-t border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                ឱកាសការងារកំពុងជ្រើសរើស
              </h2>
              <Link
                to={`/jobs?company=${company.id}`}
                className="px-3.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-600 hover:text-blue-700 text-xs font-bold inline-flex items-center gap-1 transition-colors"
              >
                មើលទាំងអស់ →
              </Link>
            </div>

            {publishedJobs.length === 0 ? (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center py-10 px-4 text-slate-500">
                <Briefcase className="w-10 h-10 mx-auto mb-2 text-slate-400" />
                <p className="font-bold text-slate-700">
                  មិនទាន់មានឱកាសការងារនៅឡើយទេ
                </p>
                <p className="text-xs sm:text-sm mt-1 text-slate-500">
                  សូមតាមដានក្រុមហ៊ុននេះ
                  ដើម្បីទទួលបានការជូនដំណឹងនៅពេលមានការងារថ្មីៗ។
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {publishedJobs.map((job) => (
                  <Link
                    key={job.id}
                    to={`/jobs/${job.id}`}
                    className="bg-slate-50/60 hover:bg-white border border-slate-200/80 hover:border-blue-300 hover:shadow-md block p-4 sm:p-5 rounded-2xl transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <h3 className="font-bold text-slate-900 text-base">
                          {job.title}
                        </h3>
                        <div className="flex flex-wrap gap-4 text-xs sm:text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {job.location}
                          </span>
                          {job.salary_min && job.salary_max && (
                            <span className="flex items-center gap-1 font-extrabold text-emerald-600">
                              <DollarSign className="w-3.5 h-3.5" />$
                              {job.salary_min} - ${job.salary_max}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            ឈប់ទទួលពាក្យ:{" "}
                            {new Date(job.deadline).toLocaleDateString("km-KH")}
                          </span>
                        </div>
                      </div>
                      <span className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 inline-flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold text-white shadow-sm shadow-blue-500/20 w-fit">
                        ដាក់ពាក្យឥឡូវ →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Candidate Reviews */}
          <div className="pt-6 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span>ការវាយតម្លៃពីបេក្ខជន</span>
                  {totalReviews > 0 && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-amber-700 font-bold">
                      ★ {averageRating} ({totalReviews})
                    </span>
                  )}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  មតិយោបល់ និងការវាយតម្លៃពិតប្រាកដពីបេក្ខជន និងបុគ្គលិក
                </p>
              </div>

              <button
                onClick={handleOpenReviewModal}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-500/25 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold w-fit transition-all"
              >
                <PenLine className="w-4 h-4" />
                <span>សរសេរការវាយតម្លៃ</span>
              </button>
            </div>

            {reviewList.length === 0 ? (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center py-10 px-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-100 text-amber-500 mx-auto flex items-center justify-center mb-3">
                  <Star className="w-6 h-6 fill-amber-400" />
                </div>
                <h3 className="text-base font-bold text-slate-800 mb-1">
                  មិនទាន់មានការវាយតម្លៃនៅឡើយទេ
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mb-4">
                  តើអ្នកធ្លាប់ធ្វើការ ឬសម្ភាសន៍ជាមួយក្រុមហ៊ុន {company?.name} ដែរឬទេ? សូមចែករំលែកបទពិសោធន៍របស់អ្នក!
                </p>
                <button
                  onClick={handleOpenReviewModal}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition-all"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  <span>ធ្វើជាអ្នកដំបូងដែលវាយតម្លៃ!</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {reviewList.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-slate-50/70 border border-slate-200/80 p-5 rounded-2xl"
                  >
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 text-blue-600 font-bold flex items-center justify-center text-sm">
                          {rev.user?.name ? rev.user.name.charAt(0).toUpperCase() : "U"}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">
                            {rev.user?.name || "បេក្ខជន"}
                          </h4>
                          <span className="text-xs text-slate-400 font-medium">
                            {new Date(rev.created_at).toLocaleDateString("km-KH")}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= rev.rating
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {rev.title && (
                      <h5 className="font-bold text-slate-900 text-sm mb-1">
                        {rev.title}
                      </h5>
                    )}
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line font-normal">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white border border-slate-200/80 shadow-2xl rounded-2xl max-w-lg w-full p-6 sm:p-8 relative">
            <button
              onClick={() => setShowReviewModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <span className="inline-block p-3 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 mb-3">
                <Star className="w-6 h-6 fill-blue-600" />
              </span>
              <h3 className="text-xl font-bold text-slate-900">
                វាយតម្លៃក្រុមហ៊ុន {company?.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                ការវាយតម្លៃរបស់អ្នកនឹងជួយបេក្ខជនដទៃទៀតស្វែងយល់បន្ថែមអំពីក្រុមហ៊ុននេះ
              </p>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-5">
              {/* Rating stars */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  កម្រិតពិន្ទុ (Rating) *
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        setReviewForm({ ...reviewForm, rating: star })
                      }
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 transition-transform hover:scale-110 focus:outline-none"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= (hoverRating || reviewForm.rating)
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-600 ml-2">
                    {reviewForm.rating} / 5 ផ្កាយ
                  </span>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  ចំណងជើងការវាយតម្លៃ (មិនបង្ខំ)
                </label>
                <input
                  type="text"
                  value={reviewForm.title}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, title: e.target.value })
                  }
                  placeholder="ឧ. បរិយាកាសការងារល្អ និងមានឱកាសរីកចម្រើន"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder-slate-400 font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                />
              </div>

              {/* Comment */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  មតិយោបល់របស់អ្នក *
                </label>
                <textarea
                  rows={4}
                  required
                  value={reviewForm.comment}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, comment: e.target.value })
                  }
                  placeholder="រៀបរាប់អំពីបទពិសោធន៍របស់អ្នក អត្ថប្រយោជន៍ និងបរិយាកាសការងារ..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder-slate-400 font-normal focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  disabled={submittingReview}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-600 transition-all"
                >
                  បោះបង់
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-6 py-2.5 rounded-xl text-sm font-bold text-white shadow-md shadow-blue-500/25 disabled:opacity-50 transition-all"
                >
                  {submittingReview ? "កំពុងផ្ញើ..." : "ផ្ញើការវាយតម្លៃ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyDetails;
