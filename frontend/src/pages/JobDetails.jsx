import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  jobs,
  savedJobs,
  applications,
  resumes,
  reports,
} from "../services/api";
import Loading from "../components/common/Loading";
import ErrorState from "../components/common/ErrorState";
import toast from "react-hot-toast";

import {
  Briefcase,
  MapPin,
  Building2,
  Share2,
  Bookmark,
  BookmarkCheck,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Flag,
  X,
  Send,
  Loader2,
  Plus,
  Sparkles,
  DollarSign,
  Users,
  Calendar,
  Clock,
  ChevronRight,
} from "lucide-react";

const JobDetails = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [similarJobs, setSimilarJobs] = useState([]);

  // =========================
  // APPLY MODAL
  // =========================
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [userResumes, setUserResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);

  // =========================
  // REPORT MODAL
  // =========================
  // IMPORTANT:
  // These values must match the backend values.
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("Fraud / Scam");
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);

  // =========================
  // FETCH JOB
  // =========================
  useEffect(() => {
    let isMounted = true;

    const fetchJobDetails = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await jobs.getById(id);

        const jobData = response?.data?.data || response?.data;

        if (!isMounted) return;

        setJob(jobData);

        // =========================
        // SEEKER DATA
        // =========================
        if (isAuthenticated && user?.role === "seeker") {
          // CHECK SAVED JOB
          try {
            const savedRes = await savedJobs.check(id);

            if (isMounted) {
              setIsSaved(
                Boolean(
                  savedRes?.data?.data?.is_saved ??
                    savedRes?.data?.is_saved ??
                    false,
                ),
              );
            }
          } catch (err) {
            console.log("Could not check saved job:", err);
          }

          // CHECK APPLICATION
          try {
            const appsRes = await applications.getAll();

            const apps = appsRes?.data?.data || appsRes?.data || [];

            if (isMounted) {
              setHasApplied(
                Array.isArray(apps) &&
                  apps.some(
                    (app) => Number(app.job_id) === Number(id),
                  ),
              );
            }
          } catch (err) {
            console.log("Could not check applications:", err);
          }
        }

        // =========================
        // SIMILAR JOBS
        // =========================
        try {
          const similarRes = await jobs.getSimilar(id);

          const similarData =
            similarRes?.data?.data || similarRes?.data || [];

          if (isMounted) {
            setSimilarJobs(
              Array.isArray(similarData) ? similarData : [],
            );
          }
        } catch (err) {
          console.log("Could not load similar jobs:", err);
        }
      } catch (err) {
        console.error("Failed to load job:", err);

        if (isMounted) {
          setError(
            "មិនអាចទាញយកព័ត៌មានលម្អិតអំពីការងារបានទេ។ សូមព្យាយាមម្តងទៀត។",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchJobDetails();

    return () => {
      isMounted = false;
    };
  }, [id, isAuthenticated, user?.role]);

  // =========================
  // ESC KEY
  // =========================
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowApplyModal(false);
        setShowReportModal(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // =========================
  // OPEN APPLY MODAL
  // =========================
  const handleOpenApplyModal = async () => {
    if (!isAuthenticated) {
      toast.error("សូមចូលប្រព័ន្ធដើម្បីដាក់ពាក្យ");
      return;
    }

    if (user?.role !== "seeker") {
      toast.error(
        "មានតែបេក្ខជនស្វែងរកការងារប៉ុណ្ណោះដែលអាចដាក់ពាក្យបាន",
      );
      return;
    }

    if (hasApplied) {
      toast.error("អ្នកបានដាក់ពាក្យស្នើសុំការងារនេះរួចហើយ");
      return;
    }

    try {
      const resRes = await resumes.getAll();

      const resData = resRes?.data?.data || resRes?.data || [];

      const resumeList = Array.isArray(resData) ? resData : [];

      setUserResumes(resumeList);

      if (resumeList.length > 0) {
        const defaultRes =
          resumeList.find((r) => r.is_default) || resumeList[0];

        setSelectedResumeId(defaultRes.id);
      } else {
        setSelectedResumeId("");
      }
    } catch (err) {
      console.error("Could not load resumes:", err);
      setUserResumes([]);
      setSelectedResumeId("");
    }

    setShowApplyModal(true);
  };

  // =========================
  // APPLY JOB
  // =========================
  const handleConfirmApply = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error("សូមចូលប្រព័ន្ធជាមុនសិន");
      return;
    }

    if (user?.role !== "seeker") {
      toast.error(
        "មានតែបេក្ខជនស្វែងរកការងារប៉ុណ្ណោះដែលអាចដាក់ពាក្យបាន",
      );
      return;
    }

    if (hasApplied) {
      toast.error("អ្នកបានដាក់ពាក្យការងារនេះរួចហើយ");
      return;
    }

    setApplying(true);

    try {
      await applications.create({
        job_id: Number(id),
        resume_id: selectedResumeId
          ? Number(selectedResumeId)
          : null,
        cover_letter: coverLetter.trim(),
      });

      setHasApplied(true);
      setShowApplyModal(false);
      setCoverLetter("");

      toast.success("បានដាក់ពាក្យស្នើសុំដោយជោគជ័យ!");
    } catch (err) {
      console.error("Apply error:", err);

      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "បរាជ័យក្នុងការដាក់ពាក្យស្នើសុំ";

      toast.error(message);
    } finally {
      setApplying(false);
    }
  };

  // =========================
  // SAVE / UNSAVE JOB
  // =========================
  const handleSaveJob = async () => {
    if (!isAuthenticated) {
      toast.error("សូមចូលប្រព័ន្ធដើម្បីរក្សាទុកការងារ");
      return;
    }

    if (user?.role !== "seeker") {
      toast.error(
        "មានតែបេក្ខជនស្វែងរកការងារប៉ុណ្ណោះដែលអាចរក្សាទុកការងារបាន",
      );
      return;
    }

    try {
      if (isSaved) {
        await savedJobs.unsave(id);

        setIsSaved(false);

        toast.success("បានលុបការងារចេញពីបញ្ជីរក្សាទុក");
      } else {
        await savedJobs.save({
          job_id: Number(id),
        });

        setIsSaved(true);

        toast.success("បានរក្សាទុកការងារដោយជោគជ័យ");
      }
    } catch (err) {
      console.error("Save job error:", err);

      toast.error(
        err?.response?.data?.message ||
          "មានបញ្ហាអ្វីមួយកើតឡើង",
      );
    }
  };

  // =========================
  // SHARE
  // =========================
  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: job?.title,
          text: `ពិនិត្យមើលឱកាសការងារ ${job?.title} នៅ ${job?.company?.name}`,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);

        toast.success("បានចម្លងតំណភ្ជាប់រួចរាល់!");
      }
    } catch (err) {
      console.log("Share cancelled or failed:", err);
    }
  };

  // =========================
  // OPEN REPORT MODAL
  // =========================
  const handleOpenReportModal = () => {
    if (!isAuthenticated) {
      toast.error(
        "សូមចូលប្រព័ន្ធដើម្បីរាយការណ៍អំពីការងារនេះ",
      );
      return;
    }

    // Reset values every time modal opens
    setReportReason("Fraud / Scam");
    setReportDetails("");

    setShowReportModal(true);
  };

  // =========================
  // REPORT JOB
  // =========================
  const handleReportJob = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error(
        "សូមចូលប្រព័ន្ធដើម្បីរាយការណ៍អំពីការងារនេះ",
      );
      return;
    }

    if (!id) {
      toast.error("មិនមាន Job ID");
      return;
    }

    if (!reportReason) {
      toast.error("សូមជ្រើសរើសមូលហេតុ");
      return;
    }

    const trimmedDetails = reportDetails.trim();

    if (!trimmedDetails) {
      toast.error("សូមបញ្ចូលព័ត៌មានបន្ថែម");
      return;
    }

    if (trimmedDetails.length < 5) {
      toast.error("សូមបញ្ចូលព័ត៌មានបន្ថែមយ៉ាងហោចណាស់ 5 តួអក្សរ");
      return;
    }

    setReporting(true);

    try {
      // IMPORTANT:
      // Send backend values, NOT Khmer display text.
      const payload = {
        reportable_type: "Job",
        reportable_id: Number(id),
        reason: reportReason,
        details: trimmedDetails,
      };

      console.log("Submitting report:", payload);

      const response = await reports.create(payload);

      console.log("Report response:", response);

      toast.success(
        "បានផ្ញើការរាយការណ៍រួចរាល់។ ក្រុមការងារយើងនឹងពិនិត្យមើល។",
      );

      // Close modal
      setShowReportModal(false);

      // Reset form
      setReportReason("Fraud / Scam");
      setReportDetails("");
    } catch (err) {
      console.error("REPORT ERROR:", err);

      // =========================
      // GET BACKEND ERROR
      // =========================
      const responseData = err?.response?.data;

      console.error(
        "Backend response:",
        JSON.stringify(responseData, null, 2),
      );

      // Laravel validation errors
      if (responseData?.errors) {
        const validationErrors = responseData.errors;

        const firstError = Object.values(validationErrors)
          .flat()
          .find(Boolean);

        if (firstError) {
          toast.error(firstError);
          return;
        }
      }

      // Standard backend message
      if (responseData?.message) {
        toast.error(responseData.message);
        return;
      }

      // Error field
      if (responseData?.error) {
        toast.error(responseData.error);
        return;
      }

      // Status-specific error
      if (err?.response?.status === 400) {
        toast.error(
          "ទិន្នន័យរាយការណ៍មិនត្រឹមត្រូវ។ សូមពិនិត្យព័ត៌មានឡើងវិញ។",
        );
        return;
      }

      if (err?.response?.status === 401) {
        toast.error("សូមចូលប្រព័ន្ធម្តងទៀត");
        return;
      }

      if (err?.response?.status === 403) {
        toast.error("អ្នកមិនមានសិទ្ធិរាយការណ៍ការងារនេះទេ");
        return;
      }

      if (err?.response?.status === 404) {
        toast.error("រកមិនឃើញការងារនេះទេ");
        return;
      }

      if (err?.response?.status === 422) {
        toast.error(
          "ព័ត៌មានរាយការណ៍មិនត្រឹមត្រូវ។ សូមពិនិត្យម្តងទៀត។",
        );
        return;
      }

      toast.error("បរាជ័យក្នុងការផ្ញើការរាយការណ៍");
    } finally {
      setReporting(false);
    }
  };

  // =========================
  // COMPANY LOGO
  // =========================
  const getCompanyLogoUrl = () => {
    if (!job?.company) return null;

    if (job.company.logo_url) {
      return job.company.logo_url;
    }

    if (job.company.logo) {
      if (
        job.company.logo.startsWith("http") ||
        job.company.logo.startsWith("/storage/")
      ) {
        return job.company.logo;
      }

      return `http://localhost:8000/storage/${job.company.logo}`;
    }

    return null;
  };

  const companyLogoUrl = getCompanyLogoUrl();

  const getJobImageUrl = () => {
    if (!job) return null;
    if (job.image_url) return job.image_url;
    if (job.image) {
      if (job.image.startsWith("http") || job.image.startsWith("/storage/")) {
        return job.image;
      }
      return `http://localhost:8000/storage/${job.image}`;
    }
    return null;
  };

  const jobImageUrl = getJobImageUrl();

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <Loading message="កំពុងទាញយកព័ត៌មានការងារ..." />
    );
  }

  // =========================
  // ERROR
  // =========================
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  // =========================
  // JOB NOT FOUND
  // =========================
  if (!job) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 text-slate-800 p-4 font-['Kantumruy_Pro',sans-serif]">
        <link
          href="https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap"
          rel="stylesheet"
        />

        <div className="text-center p-8 bg-white border border-slate-200/80 rounded-3xl shadow-xl max-w-md">
          <AlertCircle className="w-16 h-16 text-cyan-600 mx-auto mb-4" />

          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            មិនទាន់មានការងារនេះទេ
          </h2>

          <p className="text-slate-500 mt-2 text-sm">
            ការងារនេះប្រហែលជាត្រូវបានជ្រើសរើសរួចរាល់
            ឬត្រូវបានលុបចេញដោយក្រុមហ៊ុន។
          </p>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 mt-6 px-5 py-2.5 rounded-2xl bg-cyan-600 text-white font-medium hover:bg-cyan-700 transition-all shadow-md shadow-cyan-600/20"
          >
            <ArrowLeft className="w-4 h-4" />
            ស្វែងរកការងារផ្សេងទៀត
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-800 font-['Kantumruy_Pro',sans-serif] py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* BACK */}
        <Link
          to="/jobs"
          className="bg-white hover:bg-slate-50 border border-slate-200/90 shadow-sm px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-600 hover:text-blue-600 inline-flex items-center gap-2 mb-6 group w-fit transition-all"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          ត្រឡប់ទៅកាន់បញ្ជីការងារទាំងអស់
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* =========================
              MAIN CONTENT
          ========================= */}
          <div className="lg:col-span-2 space-y-6">
            {/* JOB POSTER / BANNER */}
            {jobImageUrl && (
              <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl overflow-hidden p-2 max-h-[380px] flex items-center justify-center">
                <img
                  src={jobImageUrl}
                  alt={job.title}
                  className="w-full h-full object-cover max-h-[360px] rounded-xl"
                />
              </div>
            )}

            {/* HEADER */}
            <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8 relative overflow-hidden">
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                <div className="flex items-start gap-5">
                  {/* LOGO */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-50 border border-slate-200/80 p-2.5 flex items-center justify-center shrink-0 overflow-hidden">
                    {companyLogoUrl ? (
                      <img
                        src={companyLogoUrl}
                        alt={job.company?.name || "រូបសញ្ញាក្រុមហ៊ុន"}
                        className="w-full h-full object-contain rounded-xl"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <Building2 className="w-9 h-9 text-blue-600" />
                    )}
                  </div>

                  <div>
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 leading-snug">
                      {job.title}
                    </h1>

                    <Link
                      to={`/companies/${job.company?.id}`}
                      className="text-blue-600 hover:text-blue-700 font-bold text-base inline-block mt-1 transition-colors"
                    >
                      {job.company?.name}
                    </Link>

                    <div className="flex flex-wrap gap-2 mt-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-blue-50 text-blue-700 border border-blue-200/80">
                        <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                        {job.job_type?.name || "ពេញម៉ោង"}
                      </span>

                      <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 border border-slate-200/80">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        {job.location}
                      </span>

                      {job.category?.name && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                          {job.category.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* SAVE / SHARE */}
                <div className="flex items-center gap-2.5 sm:self-start">
                  {isAuthenticated && user?.role === "seeker" && (
                    <button
                      onClick={handleSaveJob}
                      className={`p-2.5 rounded-xl border transition-all ${
                        isSaved
                          ? "bg-blue-50 border-blue-200 text-blue-600 shadow-sm"
                          : "bg-white border-slate-200/90 text-slate-400 hover:text-blue-600 hover:border-slate-300 shadow-sm"
                      }`}
                      title={isSaved ? "បានរក្សាទុក" : "រក្សាទុកការងារ"}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-5 h-5 text-blue-600" />
                      ) : (
                        <Bookmark className="w-5 h-5" />
                      )}
                    </button>
                  )}

                  <button
                    onClick={handleShare}
                    className="p-2.5 rounded-xl bg-white border border-slate-200/90 text-slate-500 hover:text-slate-800 hover:border-slate-300 shadow-sm transition-all"
                    title="ចែករំលែកការងារ"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* JOB SUMMARY */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100">
                {/* SALARY */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700 mt-0.5 shadow-sm">
                    <DollarSign className="w-4 h-4" />
                  </div>

                  <div>
                    <span className="text-xs text-slate-400 font-semibold block">
                      ប្រាក់បៀវត្សរ៍
                    </span>

                    <span className="font-extrabold text-slate-900 text-sm">
                      {job.salary_min && job.salary_max
                        ? `$${Number(job.salary_min).toLocaleString()} - $${Number(job.salary_max).toLocaleString()}`
                        : "ចរចាបាន"}
                    </span>
                  </div>
                </div>

                {/* VACANCIES */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
                  <div className="p-2 rounded-lg bg-blue-100 text-blue-700 mt-0.5 shadow-sm">
                    <Users className="w-4 h-4" />
                  </div>

                  <div>
                    <span className="text-xs text-slate-400 font-semibold block">
                      ចំនួនជ្រើសរើស
                    </span>

                    <span className="font-bold text-slate-900 text-sm">
                      {job.vacancies || 1} នាក់
                    </span>
                  </div>
                </div>

                {/* CREATED */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
                  <div className="p-2 rounded-lg bg-indigo-100 text-indigo-700 mt-0.5 shadow-sm">
                    <Calendar className="w-4 h-4" />
                  </div>

                  <div>
                    <span className="text-xs text-slate-400 font-semibold block">
                      ថ្ងៃផុសការងារ
                    </span>

                    <span className="font-bold text-slate-900 text-sm">
                      {job.created_at
                        ? new Date(
                            job.created_at,
                          ).toLocaleDateString("km-KH")
                        : "ថ្មីៗនេះ"}
                    </span>
                  </div>
                </div>

                {/* DEADLINE */}
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100">
                  <div className="p-2 rounded-lg bg-rose-100 text-rose-700 mt-0.5 shadow-sm">
                    <Clock className="w-4 h-4" />
                  </div>

                  <div>
                    <span className="text-xs text-slate-400 font-semibold block">
                      ថ្ងៃផុតកំណត់
                    </span>

                    <span className="font-bold text-rose-600 text-sm">
                      {job.deadline
                        ? new Date(
                            job.deadline,
                          ).toLocaleDateString("km-KH")
                        : "នៅចំហ"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2.5">
                <span className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                  <Sparkles className="w-4 h-4" />
                </span>
                អំពីតួនាទីនេះ
              </h2>

              <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-line text-sm sm:text-base font-normal">
                {job.description}
              </div>
            </div>

            {/* REQUIREMENTS */}
            {job.requirements && (
              <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-4">
                  លក្ខខណ្ឌ និងតម្រូវការ
                </h2>

                <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-line text-sm sm:text-base font-normal">
                  {job.requirements}
                </div>
              </div>
            )}

            {/* RESPONSIBILITIES */}
            {job.responsibilities && (
              <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-4">
                  ភារកិច្ចទទួលខុសត្រូវចម្បង
                </h2>

                <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-line text-sm sm:text-base font-normal">
                  {job.responsibilities}
                </div>
              </div>
            )}

            {/* SKILLS */}
            {job.skills && job.skills.length > 0 && (
              <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-4">
                  ជំនាញដែលត្រូវការ
                </h2>

                <div className="flex flex-wrap gap-2.5">
                  {job.skills.map((skill) => (
                    <span
                      key={skill.id || skill.name}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 border border-slate-200/80 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* =========================
              SIDEBAR
          ========================= */}
          <div className="space-y-6">
            {/* APPLY */}
            <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sticky top-24">
              <h3 className="text-lg font-bold text-slate-900 mb-4">
                សកម្មភាព
              </h3>

              <button
                onClick={handleOpenApplyModal}
                disabled={hasApplied}
                className={`w-full py-3.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
                  hasApplied
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                    : "bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/35"
                }`}
              >
                {hasApplied ? (
                  <span className="flex items-center justify-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    បានដាក់ពាក្យរួចរាល់
                  </span>
                ) : (
                  "ដាក់ពាក្យឥឡូវនេះ"
                )}
              </button>

              {!isAuthenticated && (
                <p className="text-center text-xs text-slate-500 mt-3">
                  សូម{" "}
                  <Link
                    to="/login"
                    className="text-blue-600 font-semibold hover:underline"
                  >
                    ចូលប្រព័ន្ធ
                  </Link>{" "}
                  ដើម្បីដាក់ពាក្យស្នើសុំការងារ។
                </p>
              )}

              {/* REPORT BUTTON */}
              <button
                onClick={handleOpenReportModal}
                className="w-full mt-4 inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-400 hover:text-rose-600 transition-colors"
              >
                <Flag className="w-3.5 h-3.5" />
                រាយការណ៍អំពីការងារនេះ
              </button>
            </div>

            {/* COMPANY */}
            {job.company && (
              <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">
                  អំពីក្រុមហ៊ុន
                </h3>

                <div className="flex items-center gap-3.5 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200/80 p-1.5 flex items-center justify-center overflow-hidden shrink-0">
                    {companyLogoUrl ? (
                      <img
                        src={companyLogoUrl}
                        alt={job.company.name || "ក្រុមហ៊ុន"}
                        className="w-full h-full object-contain rounded-lg"
                      />
                    ) : (
                      <Building2 className="w-6 h-6 text-blue-600" />
                    )}
                  </div>

                  <div>
                    <p className="font-bold text-slate-900">
                      {job.company.name}
                    </p>

                    {job.company.industry && (
                      <p className="text-xs text-slate-500 font-medium">
                        {job.company.industry}
                      </p>
                    )}
                  </div>
                </div>

                {job.company.description && (
                  <p className="text-xs text-slate-600 line-clamp-3 mb-5 leading-relaxed font-normal">
                    {job.company.description}
                  </p>
                )}

                <Link
                  to={`/companies/${job.company.id}`}
                  className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1 transition-colors"
                >
                  មើលព័ត៌មានក្រុមហ៊ុន
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* SIMILAR JOBS */}
            {similarJobs.length > 0 && (
              <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">
                  ឱកាសការងារស្រដៀងគ្នា
                </h3>

                <div className="space-y-2.5">
                  {similarJobs.slice(0, 4).map((similar) => (
                    <Link
                      key={similar.id}
                      to={`/jobs/${similar.id}`}
                      className="block p-3 rounded-xl border border-transparent hover:border-slate-200 hover:bg-slate-50 transition-all group"
                    >
                      <p className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors text-sm">
                        {similar.title}
                      </p>

                      <p className="text-xs text-slate-500 mt-1">
                        {similar.company?.name}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ============================================================
          APPLY MODAL
      ============================================================ */}
      {showApplyModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200/80 shadow-2xl max-w-lg w-full p-6 sm:p-8 rounded-2xl animate-scaleUp text-slate-800">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  ដាក់ពាក្យស្នើសុំការងារ
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  {job.title} — {job.company?.name}
                </p>
              </div>

              <button
                onClick={() => setShowApplyModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="បិទ"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleConfirmApply}
              className="space-y-5"
            >
              {/* CV */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    ជ្រើសរើសប្រវត្តិរូបសង្ខេប (CV)
                  </label>

                  <Link
                    to="/seeker/resume"
                    className="text-xs text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <Plus className="w-3 h-3" />
                    គ្រប់គ្រង CV
                  </Link>
                </div>

                {userResumes.length === 0 ? (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                    មិនទាន់មានប្រវត្តិរូបសង្ខេប (CV)
                    នៅក្នុងប្រព័ន្ធទេ។ អ្នកអាចដាក់ពាក្យឥឡូវនេះ ឬ{" "}
                    <Link
                      to="/seeker/resume"
                      className="font-bold underline"
                    >
                      បញ្ចូល CV ជាមុនសិន
                    </Link>
                    .
                  </div>
                ) : (
                  <select
                    value={selectedResumeId}
                    onChange={(e) =>
                      setSelectedResumeId(e.target.value)
                    }
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200/90 rounded-xl text-sm text-slate-800 font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                  >
                    {userResumes.map((res) => (
                      <option key={res.id} value={res.id}>
                        {res.title}{" "}
                        {res.is_default
                          ? "(មេ/Default)"
                          : ""}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* COVER LETTER */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  លិខិតអម / ការណែនាំខ្លួន (Cover Note)
                </label>

                <textarea
                  rows={4}
                  value={coverLetter}
                  onChange={(e) =>
                    setCoverLetter(e.target.value)
                  }
                  placeholder="រៀបរាប់សង្ខេបអំពីមូលហេតុដែលអ្នកស័ក្តិសមសម្រាប់តួនាទីនេះ..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 font-normal focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                />
              </div>

              {/* BUTTONS */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowApplyModal(false)}
                  className="flex-1 py-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-all"
                >
                  បោះបង់
                </button>

                <button
                  type="submit"
                  disabled={applying}
                  className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-500/25 disabled:opacity-70 transition-all"
                >
                  {applying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      កំពុងផ្ញើ...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      ផ្ញើពាក្យស្នើសុំ
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          REPORT MODAL
      ============================================================ */}
      {showReportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-slate-200/80 shadow-2xl max-w-md w-full p-6 sm:p-8 rounded-2xl animate-scaleUp text-slate-800">
            {/* HEADER */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  រាយការណ៍អំពីការងារនេះ
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  {job.title}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!reporting) {
                    setShowReportModal(false);
                  }
                }}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="បិទ"
                disabled={reporting}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleReportJob}
              className="space-y-4"
            >
              {/* REASON */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  មូលហេតុ
                </label>

                <select
                  value={reportReason}
                  onChange={(e) =>
                    setReportReason(e.target.value)
                  }
                  disabled={reporting}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/90 rounded-xl text-sm text-slate-800 font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all disabled:opacity-60"
                >
                  <option value="Fraud / Scam">
                    ការឆបោក / ស្ពែម
                  </option>

                  <option value="Misleading Information">
                    ព័ត៌មានភូតភរ/មិនពិត
                  </option>

                  <option value="Expired Position">
                    ការងារនេះបានផុតកំណត់ហើយ
                  </option>

                  <option value="Discriminatory Content">
                    ខ្លឹមសាររើសអើង
                  </option>

                  <option value="Other">
                    ផ្សេងៗ
                  </option>
                </select>
              </div>

              {/* DETAILS */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  ព័ត៌មានបន្ថែម
                </label>

                <textarea
                  rows={4}
                  value={reportDetails}
                  onChange={(e) =>
                    setReportDetails(e.target.value)
                  }
                  disabled={reporting}
                  placeholder="សូមបញ្ជាក់អំពីមូលហេតុដែលការងារនេះល្មើសនឹងលក្ខខណ្ឌ..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 font-normal focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all disabled:opacity-60"
                  required
                />

                <div className="flex justify-between mt-1">
                  <span className="text-[11px] text-slate-400">
                    សូមបញ្ចូលព័ត៌មានយ៉ាងហោចណាស់ 5 តួអក្សរ
                  </span>

                  <span className="text-[11px] text-slate-400">
                    {reportDetails.length}
                  </span>
                </div>
              </div>

              {/* BUTTONS */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!reporting) {
                      setShowReportModal(false);
                    }
                  }}
                  disabled={reporting}
                  className="flex-1 py-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm disabled:opacity-50 transition-all"
                >
                  បោះបង់
                </button>

                <button
                  type="submit"
                  disabled={
                    reporting ||
                    !reportReason ||
                    reportDetails.trim().length < 5
                  }
                  className="bg-rose-600 hover:bg-rose-700 text-white flex-1 py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-rose-600/20 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
                >
                  {reporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      កំពុងផ្ញើ...
                    </>
                  ) : (
                    <>
                      <Flag className="w-4 h-4" />
                      បញ្ជូនការរាយការណ៍
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;