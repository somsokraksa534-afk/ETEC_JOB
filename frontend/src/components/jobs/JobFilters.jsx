import React, { useState, useEffect } from "react";
import {
  SlidersHorizontal,
  X,
  ChevronDown,
  ChevronUp,
  Filter,
  DollarSign,
  MapPin,
  Briefcase,
  Users,
  Clock,
} from "lucide-react";

const JobFilters = ({
  categories = [],
  jobTypes = [],
  filters = {},
  onFilterChange,
  onClear,
  className = "",
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localFilters, setLocalFilters] = useState(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleChange = (key, value) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFilterChange(key, value);
  };

  const handleClearAll = () => {
    setLocalFilters({});
    if (onClear) onClear();
  };

  const filterSections = [
    {
      id: "category_id",
      label: "ជំពូក/ប្រភេទការងារ",
      icon: Briefcase,
      type: "select",
      options: categories.map((c) => ({ value: c.id, label: c.name })),
      placeholder: "គ្រប់ប្រភេទទាំងអស់",
    },
    {
      id: "job_type_id",
      label: "ប្រភេទកិច្ចសន្យា",
      icon: Clock,
      type: "select",
      options: jobTypes.map((j) => ({ value: j.id, label: j.name })),
      placeholder: "គ្រប់ទម្រង់ទាំងអស់",
    },
    {
      id: "location",
      label: "ទីតាំង",
      icon: MapPin,
      type: "text",
      placeholder: "រាជធានី ឬខេត្ត",
    },
    {
      id: "experience_level",
      label: "កម្រិតបទពិសោធន៍",
      icon: Users,
      type: "select",
      options: [
        { value: "entry", label: "កម្រិតដំបូង (Entry Level)" },
        { value: "junior", label: "កម្រិតទាប (Junior)" },
        { value: "mid", label: "កម្រិតមធ្យម (Mid Level)" },
        { value: "senior", label: "កម្រិតខ្ពស់ (Senior)" },
      ],
      placeholder: "គ្រប់កម្រិតបទពិសោធន៍",
    },
    {
      id: "salary_min",
      label: "ប្រាក់ខែអប្បបរមា",
      icon: DollarSign,
      type: "number",
      placeholder: "ទាបបំផុត $",
    },
    {
      id: "salary_max",
      label: "ប្រាក់ខែអតិបរមា",
      icon: DollarSign,
      type: "number",
      placeholder: "ខ្ពស់បំផុត $",
    },
  ];

  const hasActiveFilters = Object.values(localFilters).some(
    (v) => v && v !== "",
  );

  return (
    <div
      className={`bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 font-['Kantumruy_Pro',sans-serif] ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100/80 flex items-center justify-center">
            <Filter className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base">តម្រងស្វែងរក</h3>
            {hasActiveFilters && (
              <span className="text-xs text-blue-600 font-semibold">
                បានជ្រើសរើស{" "}
                {
                  Object.values(localFilters).filter((v) => v && v !== "")
                    .length
                }
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              onClick={handleClearAll}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-200 hover:border-rose-600 flex items-center gap-1 transition-all"
            >
              <X className="w-3.5 h-3.5" />
              សម្អាតទាំងអស់
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 md:hidden transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Filters Grid */}
      <div className={`pt-5 ${isExpanded ? "block" : "hidden md:block"}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filterSections.map((section) => (
            <div key={section.id} className="space-y-1.5">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase tracking-wider">
                <section.icon className="w-3.5 h-3.5 text-blue-600" />
                {section.label}
              </label>

              {section.type === "select" ? (
                <div className="bg-slate-50 border border-slate-200/90 rounded-xl px-3 py-2 hover:border-slate-300 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                  <select
                    value={localFilters[section.id] || ""}
                    onChange={(e) => handleChange(section.id, e.target.value)}
                    className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none cursor-pointer"
                  >
                    <option value="">{section.placeholder}</option>
                    {section.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2 hover:border-slate-300 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                  <input
                    type={section.type}
                    value={localFilters[section.id] || ""}
                    onChange={(e) => handleChange(section.id, e.target.value)}
                    placeholder={section.placeholder}
                    className="w-full bg-transparent text-sm font-semibold text-slate-800 outline-none placeholder-slate-400"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Apply Filters Button (Mobile) */}
        <div className="mt-5 md:hidden">
          <button
            onClick={() => setIsExpanded(false)}
            className="w-full py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-500/25 transition-all"
          >
            អនុវត្តតម្រង
          </button>
        </div>
      </div>

      {/* Active Filters Tags */}
      {hasActiveFilters && (
        <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
          {Object.entries(localFilters).map(([key, value]) => {
            if (!value || value === "") return null;
            const section = filterSections.find((s) => s.id === key);
            const label =
              section?.options?.find((o) => String(o.value) === String(value))?.label || value;
            return (
              <span
                key={key}
                className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200/80 rounded-lg shadow-sm"
              >
                {section?.icon && <section.icon className="w-3.5 h-3.5 text-blue-600" />}
                <span>{label}</span>
                <button
                  onClick={() => handleChange(key, "")}
                  className="hover:text-rose-600 transition-colors ml-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default JobFilters;
