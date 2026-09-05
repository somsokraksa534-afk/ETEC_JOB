import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  Users,
  Award,
  ArrowRight,
  TrendingUp,
  Clock,
  MapPin,
  DollarSign,
  Star,
  Search,
  Sparkles,
  Shield,
  Zap,
  CheckCircle2,
  Check,
} from "lucide-react";
import { jobs, companies, categories as categoriesApi } from "../services/api";
import JobCard from "../components/jobs/JobCard";
import CompanyCard from "../components/companies/CompanyCard";
import Loading from "../components/common/Loading";
import ErrorState from "../components/common/ErrorState";

const Home = () => {
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [latestJobs, setLatestJobs] = useState([]);
  const [featuredCompanies, setFeaturedCompanies] = useState([]);
  const [stats, setStats] = useState({});
  const [categoryCounts, setCategoryCounts] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchHomeData();
    fetchCategoryCounts();
  }, []);

  const categories = [
    {
      name: "បច្ចេកវិទ្យា (Technology)",
      slug: "technology",
      icon: Zap,
      iconColor: "text-blue-600",
    },
    {
      name: "ទីផ្សារ (Marketing)",
      slug: "marketing",
      icon: TrendingUp,
      iconColor: "text-purple-600",
    },
    {
      name: "ហិរញ្ញវត្ថុ (Finance)",
      slug: "finance",
      icon: DollarSign,
      iconColor: "text-emerald-600",
    },
    {
      name: "សុខាភិបាល (Healthcare)",
      slug: "healthcare",
      icon: Shield,
      iconColor: "text-rose-600",
    },
    {
      name: "អប់រំ (Education)",
      slug: "education",
      icon: Award,
      iconColor: "text-amber-600",
    },
    {
      name: "វិស្វកម្ម (Engineering)",
      slug: "engineering",
      icon: Building2,
      iconColor: "text-indigo-600",
    },
    {
      name: "ផ្នែកលក់ (Sales)",
      slug: "sales",
      icon: Users,
      iconColor: "text-orange-600",
    },
    {
      name: "រចនា (Design)",
      slug: "design",
      icon: Sparkles,
      iconColor: "text-pink-600",
    },
  ];

  const fetchHomeData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [featuredRes, latestRes, companiesRes, statsRes] = await Promise.all([
        jobs.getFeatured().catch(() => ({ data: { data: [] } })),
        jobs.getLatest().catch(() => ({ data: { data: [] } })),
        companies.getFeatured().catch(() => ({ data: { data: [] } })),
        jobs.getStats().catch(() => ({ data: { data: {} } })),
      ]);

      setFeaturedJobs(featuredRes?.data?.data || []);
      setLatestJobs(latestRes?.data?.data || []);
      setFeaturedCompanies(companiesRes?.data?.data || []);
      setStats(statsRes?.data?.data || {});
    } catch (err) {
      console.error("Error fetching home data:", err);
      setError("បរាជ័យក្នុងការទាញយកទិន្នន័យទំព័រដើម។ សូមព្យាយាមម្តងទៀត។");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoryCounts = async () => {
    try {
      const response = await categoriesApi.getAll();
      const list = response?.data?.data || response?.data || [];
      const counts = {};
      if (Array.isArray(list)) {
        list.forEach((item) => {
          if (item.slug) {
            counts[item.slug] = item.jobs_count || item.jobs?.length || 0;
          }
        });
      }
      setCategoryCounts(counts);
    } catch (error) {
      console.warn("Could not load category counts:", error);
    }
  };

  const navigate = useNavigate();
  const [locationQuery, setLocationQuery] = useState("");

  const getCompanyLogo = (job) => {
    if (!job?.company) return null;
    if (job.company.logo_url) return job.company.logo_url;
    if (job.company.logo) {
      if (job.company.logo.startsWith("http")) return job.company.logo;
      if (job.company.logo.startsWith("/storage/")) return job.company.logo;
      return `http://localhost:8000/storage/${job.company.logo}`;
    }
    return null;
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.append("search", searchQuery.trim());
    if (locationQuery.trim()) params.append("location", locationQuery.trim());
    const qs = params.toString();
    navigate(qs ? `/jobs?${qs}` : "/jobs");
  };

  const handleTagClick = (tag) => {
    setSearchQuery(tag);
    navigate(`/jobs?search=${encodeURIComponent(tag)}`);
  };

  const spotlightJob = featuredJobs && featuredJobs.length > 0 ? featuredJobs[0] : null;
  const spotlightLogo = getCompanyLogo(spotlightJob);

  if (loading) {
    return <Loading message="កំពុងស្វែងរកឱកាសការងារដ៏ល្អបំផុត..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchHomeData} />;
  }

  return (
    <div className="min-h-screen text-slate-800 font-['Kantumruy_Pro',sans-serif]">
      {/* =====================================================
          ULTRA-MODERN HERO SECTION
      ===================================================== */}
      <section className="relative overflow-hidden pt-8 pb-16 lg:pt-14 lg:pb-24 border-b border-slate-200/60 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/40">
        {/* Ambient Radial Mesh Lighting */}
        <div className="absolute top-0 left-1/4 -translate-y-1/2 w-[600px] h-[500px] bg-gradient-to-br from-blue-400/15 via-indigo-400/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute top-1/3 right-10 w-[500px] h-[400px] bg-gradient-to-bl from-violet-400/15 via-purple-300/10 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />
        
        {/* Subtle Decorative Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#cbd5e1_1px,transparent_1px),linear-gradient(to_bottom,#cbd5e1_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_10%,#000_60%,transparent_100%)] opacity-20 pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* ---------------- LEFT COLUMN: HEADLINE & SEARCH ---------------- */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              
              {/* Live Status Pill */}
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 backdrop-blur-md border border-blue-200/90 text-blue-700 shadow-sm shadow-blue-500/5 mb-6">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-xs sm:text-sm font-bold tracking-tight">
                  វេទិកាការងារ & អាជីពឈានមុខលេខ ១ នៅកម្ពុជា
                </span>
                <Sparkles className="w-3.5 h-3.5 text-blue-600 ml-0.5" />
              </div>

              {/* Display Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.18] mb-6">
                ស្វែងរកការងារក្នុងក្ដីស្រមៃ{" "}
                <span className="block mt-1 sm:mt-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600">
                  កសាងអនាគតជោគជ័យ
                </span>
                ជាមួយ ETEC JOB
              </h1>

              {/* Sub-headline */}
              <p className="text-base sm:text-lg text-slate-600 mb-8 max-w-xl leading-relaxed font-medium">
                ភ្ជាប់ទំនាក់ទំនងដោយផ្ទាល់ជាមួយក្រុមហ៊ុនឈានមុខជាង 1,200+ រុករកឱកាសការងារបច្ចេកវិទ្យា និងជំនាញផ្សេងៗប្រកបដោយទំនុកចិត្ត និងរហ័សទាន់ចិត្ត។
              </p>

              {/* High-Tech Segmented Floating Search Bar */}
              <div className="w-full bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-2xl shadow-blue-900/10 rounded-2xl sm:rounded-3xl p-2.5 sm:p-3 mb-5 transition-all focus-within:ring-4 focus-within:ring-blue-500/10 focus-within:border-blue-400">
                <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  
                  {/* Keyword Segment */}
                  <div className="flex-1 flex items-center gap-3 px-4 py-3 bg-slate-50/90 hover:bg-slate-50 focus-within:bg-white rounded-xl sm:rounded-2xl border border-slate-200/70 focus-within:border-blue-500 transition-all">
                    <Search className="w-5 h-5 text-blue-600 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ឈ្មោះការងារ, ជំនាញ ឬក្រុមហ៊ុន..."
                      className="w-full bg-transparent outline-none text-sm text-slate-800 placeholder-slate-400 font-semibold"
                    />
                  </div>

                  {/* Location Selector Segment */}
                  <div className="sm:max-w-[200px] flex items-center gap-2.5 px-4 py-3 bg-slate-50/90 hover:bg-slate-50 focus-within:bg-white rounded-xl sm:rounded-2xl border border-slate-200/70 focus-within:border-blue-500 transition-all">
                    <MapPin className="w-4 h-4 text-rose-500 shrink-0" />
                    <select
                      value={locationQuery}
                      onChange={(e) => setLocationQuery(e.target.value)}
                      className="w-full bg-transparent outline-none text-sm text-slate-700 font-semibold cursor-pointer"
                    >
                      <option value="">គ្រប់ទីតាំងទាំងអស់</option>
                      <option value="ភ្នំពេញ">រាជធានីភ្នំពេញ</option>
                      <option value="សៀមរាប">ខេត្តសៀមរាប</option>
                      <option value="បាត់ដំបង">ខេត្តបាត់ដំបង</option>
                      <option value="ព្រះសីហនុ">ខេត្តព្រះសីហនុ</option>
                      <option value="Remote">ការងារពីផ្ទះ (Remote)</option>
                    </select>
                  </div>

                  {/* Search CTA */}
                  <button
                    type="submit"
                    className="px-7 py-3.5 rounded-xl sm:rounded-2xl font-bold text-sm bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white shadow-lg shadow-blue-600/25 hover:shadow-xl hover:shadow-blue-600/35 transition-all shrink-0 flex items-center justify-center gap-2 group cursor-pointer"
                  >
                    <span>ស្វែងរក</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </form>
              </div>

              {/* Popular Search Tags */}
              <div className="flex flex-wrap items-center gap-2 mb-8 text-xs">
                <span className="text-slate-400 font-semibold flex items-center gap-1 shrink-0 mr-1">
                  <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
                  ពេញនិយម៖
                </span>
                {["Frontend", "React.js", "UI/UX Design", "Laravel", "Mobile App", "Marketing"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleTagClick(tag)}
                    className="px-3 py-1.5 rounded-lg bg-white/80 hover:bg-blue-50 hover:text-blue-600 border border-slate-200/80 hover:border-blue-200 text-slate-600 font-semibold transition-all duration-200 cursor-pointer shadow-sm"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {/* Social Proof Trust Strip */}
              <div className="flex flex-wrap items-center gap-4 pt-6 border-t border-slate-200/70 w-full">
                {/* Candidate Avatars */}
                <div className="flex -space-x-2.5 overflow-hidden">
                  <img
                    className="inline-block h-9 w-9 rounded-full ring-2 ring-white object-cover"
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                    alt="Candidate"
                  />
                  <img
                    className="inline-block h-9 w-9 rounded-full ring-2 ring-white object-cover"
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
                    alt="Candidate"
                  />
                  <img
                    className="inline-block h-9 w-9 rounded-full ring-2 ring-white object-cover"
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80"
                    alt="Candidate"
                  />
                  <img
                    className="inline-block h-9 w-9 rounded-full ring-2 ring-white object-cover"
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80"
                    alt="Candidate"
                  />
                  <div className="h-9 w-9 rounded-full ring-2 ring-white bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-[10px] font-black text-white shadow-sm">
                    +50k
                  </div>
                </div>

                {/* Rating & Trust Info */}
                <div className="flex flex-col">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                    <span className="text-xs font-bold text-slate-800 ml-1">4.9 / 5.0</span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">
                    ទំនុកចិត្តពីបេក្ខជនជាង <span className="font-bold text-slate-700">50,000+</span> នាក់នៅទូទាំងប្រទេស
                  </p>
                </div>
              </div>

            </div>

            {/* ---------------- RIGHT COLUMN: INTERACTIVE PREVIEW SHOWCASE ---------------- */}
            <div className="lg:col-span-5 relative w-full pt-4 lg:pt-0">
              
              {/* Subtle Ambient Glow Behind Cards */}
              <div className="absolute -top-8 -right-8 w-64 h-64 bg-blue-500/15 rounded-full blur-3xl -z-10 pointer-events-none animate-pulse" />
              <div className="absolute -bottom-8 -left-8 w-64 h-64 bg-indigo-500/15 rounded-full blur-3xl -z-10 pointer-events-none" />

              {/* Main Spotlight Card */}
              <div className="bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-3xl p-6 sm:p-7 shadow-[0_20px_50px_rgba(30,58,138,0.09)] transition-all duration-300 hover:shadow-[0_25px_60px_rgba(30,58,138,0.14)] relative">
                
                {/* Spotlight Header */}
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-blue-500/20 overflow-hidden shrink-0">
                      {spotlightLogo ? (
                        <img
                          src={spotlightLogo}
                          alt="Company"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      ) : (
                        <Building2 className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 text-base">
                          {spotlightJob?.company?.name || "ETEC Technology Center"}
                        </span>
                        <CheckCircle2 className="w-4 h-4 text-blue-600 fill-blue-50" />
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mt-0.5">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {spotlightJob?.location || "រាជធានីភ្នំពេញ"}
                        </span>
                        <span>•</span>
                        <span className="text-emerald-600 font-semibold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping"></span>
                          ទើបតែបង្ហោះ
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-bold shrink-0">
                    Featured
                  </span>
                </div>

                {/* Job Title & Badges */}
                <div className="mb-5">
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug hover:text-blue-600 transition-colors">
                    {spotlightJob?.title || "Senior Full-Stack Software Engineer"}
                  </h3>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                      {spotlightJob?.job_type?.name || "ពេញម៉ោង (Full-Time)"}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold">
                      {spotlightJob?.experience_level || "កម្រិតមធ្យម - ជាន់ខ្ពស់"}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">
                      បន្ទាន់ (Urgent)
                    </span>
                  </div>
                </div>

                {/* Salary & CTA Row */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-xs text-slate-400 block font-medium">ប្រាក់ខែប៉ាន់ស្មាន</span>
                    <span className="text-base sm:text-lg font-black text-emerald-600">
                      {spotlightJob?.salary_min && spotlightJob?.salary_max
                        ? `$${spotlightJob.salary_min} - $${spotlightJob.salary_max}`
                        : "$1,200 - $2,500"}
                      <span className="text-xs text-slate-400 font-normal"> /ខែ</span>
                    </span>
                  </div>
                  <Link
                    to={spotlightJob?.id ? `/jobs/${spotlightJob.id}` : "/jobs"}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 hover:shadow-lg transition-all flex items-center gap-1.5 group cursor-pointer"
                  >
                    <span>ដាក់ពាក្យឥឡូវ</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>

              {/* Floating Accessory 1: AI Match Badge (Top-Right) */}
              <div className="absolute -top-5 -right-3 sm:-right-5 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl p-3.5 shadow-xl shadow-blue-900/10 hidden sm:flex items-center gap-3 animate-bounce [animation-duration:6s]">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 shrink-0">
                  <Sparkles className="w-5 h-5 fill-emerald-500 text-emerald-500" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-black text-slate-900">ត្រូវគ្នា 98%</span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-700">ខ្ពស់</span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">ត្រូវគ្នានឹងជំនាញរបស់អ្នក</p>
                </div>
              </div>

              {/* Floating Accessory 2: Recent Hire Notification (Bottom-Left) */}
              <div className="absolute -bottom-5 -left-3 sm:-left-5 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl p-3.5 shadow-xl shadow-blue-900/10 hidden sm:flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 text-white flex items-center justify-center text-xs font-bold overflow-hidden ring-2 ring-white">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white flex items-center justify-center text-white">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    បេក្ខជនត្រូវបានជ្រើសរើស!
                  </p>
                  <p className="text-[11px] text-slate-500 font-medium">
                    ទើបទទួលបានការងារថ្មី • ៥ នាទីមុន
                  </p>
                </div>
              </div>

            </div>

          </div>

          {/* =====================================================
              METRICS / STATS STRIP
          ===================================================== */}
          <div className="mt-14 lg:mt-18 pt-10 border-t border-slate-200/70 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            {/* Stat 1: Total Jobs */}
            <div className="bg-white/80 backdrop-blur-md border border-slate-200/80 hover:border-blue-300 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all duration-300 group hover:-translate-y-1">
              <div className="flex items-center gap-3.5 mb-2">
                <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                    {stats.total_jobs ? `${stats.total_jobs}+` : "5,000+"}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-500">
                    ការងារជ្រើសរើស
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                ឱកាសការងារថ្មីៗរៀងរាល់ថ្ងៃ
              </p>
            </div>

            {/* Stat 2: Companies */}
            <div className="bg-white/80 backdrop-blur-md border border-slate-200/80 hover:border-indigo-300 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all duration-300 group hover:-translate-y-1">
              <div className="flex items-center gap-3.5 mb-2">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {stats.total_companies ? `${stats.total_companies}+` : "1,200+"}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-500">
                    ក្រុមហ៊ុនដៃគូ
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                ក្រុមហ៊ុនដែលបានផ្ទៀងផ្ទាត់
              </p>
            </div>

            {/* Stat 3: Applications */}
            <div className="bg-white/80 backdrop-blur-md border border-slate-200/80 hover:border-emerald-300 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all duration-300 group hover:-translate-y-1">
              <div className="flex items-center gap-3.5 mb-2">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
                    {stats.total_applications ? `${stats.total_applications}+` : "45,000+"}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-500">
                    ពាក្យសុំបានផ្ញើ
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                បេក្ខជនទទួលបានការងារជោគជ័យ
              </p>
            </div>

            {/* Stat 4: Categories */}
            <div className="bg-white/80 backdrop-blur-md border border-slate-200/80 hover:border-purple-300 rounded-2xl p-5 shadow-sm hover:shadow-lg transition-all duration-300 group hover:-translate-y-1">
              <div className="flex items-center gap-3.5 mb-2">
                <div className="w-11 h-11 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 group-hover:text-purple-600 transition-colors">
                    {stats.total_categories ? `${stats.total_categories}` : "25+"}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-500">
                    ជំពូកជំនាញ
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                គ្រប់វិស័យការងារពេញនិយម
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* =====================================================
          CATEGORIES SECTION
      ===================================================== */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              ស្វែងរកតាមប្រភេទការងារ
            </h2>
            <p className="text-slate-500 text-sm sm:text-base mt-2 font-medium">
              ជ្រើសរើសការងារតាមជំនាញ និងផ្នែកដែលអ្នកពេញចិត្ត
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {categories.map((category) => (
              <Link
                key={category.slug}
                to={`/jobs?category=${category.slug}`}
                className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-xl hover:border-blue-300 p-6 rounded-2xl text-center group block transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-50 group-hover:border-blue-100 group-hover:scale-110 transition-all duration-300">
                  <category.icon className={`w-6 h-6 ${category.iconColor}`} />
                </div>
                <span className="block text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">
                  {category.name}
                </span>
                <p className="text-xs font-semibold text-slate-400 mt-1.5">
                  {categoryCounts[category.slug] ?? 0} ការងារ
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================
          FEATURED JOBS
      ===================================================== */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                ការងារឆ្នើមណែនាំ
              </h2>
              <p className="text-slate-500 text-sm mt-1 font-medium">
                ឱកាសការងារពិសេសៗដែលបានជ្រើសរើសសម្រាប់អ្នក
              </p>
            </div>
            <Link
              to="/jobs"
              className="bg-white hover:bg-blue-50 border border-slate-200/90 hover:border-blue-200 px-5 py-2.5 rounded-xl text-xs font-bold text-blue-600 hover:text-blue-700 shadow-sm inline-flex items-center gap-2 group transition-all"
            >
              <span>មើលទាំងអស់</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {featuredJobs.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl text-center py-12 text-slate-400 font-semibold text-sm">
              មិនទាន់មានការងារឆ្នើមនៅឡើយទេ
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredJobs.map((job) => (
                <JobCard key={job.id} job={job} featured={true} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          LATEST JOBS
      ===================================================== */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                ការងារបច្ចុប្បន្នថ្មីៗ
              </h2>
              <p className="text-slate-500 text-sm mt-1 font-medium">
                ឱកាសការងារដែលទើបតែបានចុះផ្សាយជារៀងរាល់ថ្ងៃ
              </p>
            </div>
            <Link
              to="/jobs"
              className="bg-white hover:bg-blue-50 border border-slate-200/90 hover:border-blue-200 px-5 py-2.5 rounded-xl text-xs font-bold text-blue-600 hover:text-blue-700 shadow-sm inline-flex items-center gap-2 group transition-all"
            >
              <span>មើលទាំងអស់</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {latestJobs.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl text-center py-12 text-slate-400 font-semibold text-sm">
              មិនទាន់មានការងារថ្មីៗនៅឡើយទេ
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================
          FEATURED COMPANIES
      ===================================================== */}
      <section className="py-16 pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                ក្រុមហ៊ុនកំពូលៗ
              </h2>
              <p className="text-slate-500 text-sm mt-1 font-medium">
                ក្រុមហ៊ុនដែលកំពុងប្រកាសជ្រើសរើសបុគ្គលិកយ៉ាងសកម្ម
              </p>
            </div>
            <Link
              to="/companies"
              className="bg-white hover:bg-blue-50 border border-slate-200/90 hover:border-blue-200 px-5 py-2.5 rounded-xl text-xs font-bold text-blue-600 hover:text-blue-700 shadow-sm inline-flex items-center gap-2 group transition-all"
            >
              <span>មើលទាំងអស់</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {featuredCompanies.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl text-center py-12 text-slate-400 font-semibold text-sm">
              មិនទាន់មានក្រុមហ៊ុនបង្ហាញនៅឡើយទេ
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredCompanies.map((company) => (
                <CompanyCard key={company.id} company={company} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;