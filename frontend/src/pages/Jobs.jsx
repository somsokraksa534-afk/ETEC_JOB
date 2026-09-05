import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { jobs, categories, jobTypes } from "../services/api";
import JobCard from "../components/jobs/JobCard";
import JobSearch from "../components/jobs/JobSearch";
import JobFilters from "../components/jobs/JobFilters";
import Loading from "../components/common/Loading";
import ErrorState from "../components/common/ErrorState";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";
import {
  Briefcase,
  Filter,
  ArrowUpDown,
  LayoutGrid,
  LayoutList,
} from "lucide-react";

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobList, setJobList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoryList, setCategoryList] = useState([]);
  const [jobTypeList, setJobTypeList] = useState([]);
  const [viewMode, setViewMode] = useState("grid");
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 9,
    total: 0,
  });
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category_id: searchParams.get("category") || "",
    job_type_id: searchParams.get("job_type") || "",
    location: searchParams.get("location") || "",
    experience_level: searchParams.get("experience") || "",
    salary_min: searchParams.get("salary_min") || "",
    salary_max: searchParams.get("salary_max") || "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");

  useEffect(() => {
    fetchCategories();
    fetchJobTypes();
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [filters, pagination.current_page, sortBy, sortOrder]);

  const fetchCategories = async () => {
    try {
      const response = await categories.getAll();
      setCategoryList(response?.data?.data || []);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchJobTypes = async () => {
    try {
      const response = await jobTypes.getAll();
      setJobTypeList(response?.data?.data || []);
    } catch (err) {
      console.error("Error fetching job types:", err);
    }
  };

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: pagination.current_page,
        per_page: pagination.per_page,
        sort_by: sortBy,
        sort_order: sortOrder,
        ...filters,
      };

      Object.keys(params).forEach((key) => {
        if (!params[key]) delete params[key];
      });

      const response = await jobs.getAll(params);
      const data = response?.data?.data || response?.data || {};

      if (data.data) {
        setJobList(data.data);
        setPagination({
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 9,
          total: data.total || 0,
        });
      }
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError("បរាជ័យក្នុងការទាញយកការងារ។ សូមព្យាយាមម្តងទៀត។");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    setPagination({ ...pagination, current_page: 1 });
    updateUrlParams(newFilters);
  };

  const handleClearFilters = () => {
    const cleared = {
      search: "",
      category_id: "",
      job_type_id: "",
      location: "",
      experience_level: "",
      salary_min: "",
      salary_max: "",
    };
    setFilters(cleared);
    setPagination({ ...pagination, current_page: 1 });
    setSearchParams({});
  };

  const handlePageChange = (page) => {
    setPagination({ ...pagination, current_page: page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearch = (query) => {
    handleFilterChange("search", query);
  };

  const updateUrlParams = (newFilters) => {
    const params = {};
    Object.keys(newFilters).forEach((key) => {
      if (newFilters[key] && newFilters[key] !== "") {
        params[key] = newFilters[key];
      }
    });
    setSearchParams(params);
  };

  const sortOptions = [
    { value: "created_at:desc", label: "ថ្មីបំផុត" },
    { value: "created_at:asc", label: "ចាស់បំផុត" },
    { value: "salary_min:desc", label: "ប្រាក់ខែខ្ពស់បំផុត" },
    { value: "salary_min:asc", label: "ប្រាក់ខែទាបបំផុត" },
  ];

  if (loading) {
    return <Loading message="កំពុងស្វែងរកការងារដែលល្អបំផុតសម្រាប់អ្នក..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchJobs} />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-['Kantumruy_Pro',sans-serif]">
      {/* Header with Title & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            ស្វែងរកការងារក្នុងក្ដីស្រមៃរបស់អ្នក
          </h1>
          <p className="text-slate-500 text-sm font-semibold mt-1">
            រកឃើញការងារចំនួន {pagination.total.toLocaleString("km-KH")} កន្លែង
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Grid / List View Toggle */}
          <div className="bg-slate-100/90 border border-slate-200/80 flex items-center gap-1 p-1 rounded-xl">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "grid"
                  ? "bg-white text-blue-600 shadow-sm font-bold"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title="ទម្រង់ក្រឡា (Grid view)"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all ${
                viewMode === "list"
                  ? "bg-white text-blue-600 shadow-sm font-bold"
                  : "text-slate-400 hover:text-slate-700"
              }`}
              title="ទម្រង់បញ្ជី (List view)"
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <div className="bg-white border border-slate-200/90 shadow-sm rounded-xl px-3.5 py-2.5 flex items-center pr-9 hover:border-slate-300 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
              <select
                value={`${sortBy}:${sortOrder}`}
                onChange={(e) => {
                  const [sortByVal, sortOrderVal] = e.target.value.split(":");
                  setSortBy(sortByVal);
                  setSortOrder(sortOrderVal);
                  setPagination({ ...pagination, current_page: 1 });
                }}
                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer appearance-none"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <ArrowUpDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>

          {/* Filter Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm ${
              showFilters
                ? "bg-blue-600 text-white shadow-blue-500/25 border border-blue-600"
                : "bg-white text-slate-700 hover:text-blue-600 border border-slate-200/90 hover:border-slate-300"
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>តម្រងស្វែងរក</span>
            {Object.values(filters).some((v) => v && v !== "") && (
              <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></span>
            )}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-8">
        <JobSearch
          onSearch={handleSearch}
          initialValue={filters.search}
          placeholder="ស្វែងរកចំណងជើងការងារ ពាក្យគន្លឹះ ឬឈ្មោះក្រុមហ៊ុន..."
        />
      </div>

      {/* Filters Box */}
      {showFilters && (
        <div className="mb-8 animate-fadeIn">
          <JobFilters
            categories={categoryList}
            jobTypes={jobTypeList}
            filters={filters}
            onFilterChange={handleFilterChange}
            onClear={handleClearFilters}
          />
        </div>
      )}

      {/* Jobs Grid */}
      {jobList.length === 0 ? (
        <EmptyState
          title="រកមិនឃើញការងារទេ"
          description="សូមព្យាយាមកែសម្រួលការស្វែងរក ឬតម្រងរបស់អ្នកដើម្បីស្វែងរកការងារដែលអ្នកចង់បាន។"
          actionText="សម្អាតតម្រងទាំងអស់"
          onAction={handleClearFilters}
        />
      ) : (
        <>
          <div
            className={`grid ${
              viewMode === "grid"
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "grid-cols-1 gap-5"
            }`}
          >
            {jobList.map((job) => (
              <div key={job.id} className={viewMode === "list" ? "w-full" : ""}>
                <JobCard job={job} />
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.last_page > 1 && (
            <div className="mt-12 flex justify-center">
              <Pagination
                currentPage={pagination.current_page}
                totalPages={pagination.last_page}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Jobs;
