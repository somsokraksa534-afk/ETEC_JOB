import React, { useState, useEffect } from "react";
import { companies } from "../services/api";
import CompanyCard from "../components/companies/CompanyCard";
import Loading from "../components/common/Loading";
import ErrorState from "../components/common/ErrorState";
import { Search, Building2, Sparkles } from "lucide-react";

const Companies = () => {
  const [companyList, setCompanyList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCompanies, setFilteredCompanies] = useState([]);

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
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = companyList.filter(
        (company) =>
          company.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          company.industry?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
      setFilteredCompanies(filtered);
    } else {
      setFilteredCompanies(companyList);
    }
  }, [searchTerm, companyList]);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await companies.getAll();
      const rawData = response?.data?.data;
      const list = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
          ? rawData.data
          : Array.isArray(response?.data)
            ? response.data
            : [];

      setCompanyList(list);
      setFilteredCompanies(list);
    } catch (err) {
      console.error("❌ Error fetching companies:", err);
      setError("បរាជ័យក្នុងការទាញយកទិន្នន័យក្រុមហ៊ុន។ សូមព្យាយាមម្តងទៀត។");
      setCompanyList([]);
      setFilteredCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading message="កំពុងផ្ទុកទិន្នន័យក្រុមហ៊ុន..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchCompanies} />;
  }

  return (
    <div className="relative min-h-screen text-slate-800 py-10 px-4 sm:px-6 lg:px-8 font-['Kantumruy_Pro',sans-serif]">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header & Search Bar Card */}
        <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-semibold tracking-wide uppercase mb-3">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" /> ក្រុមហ៊ុនដៃគូកំពូលៗ
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              ស្វែងរកក្រុមហ៊ុនឈានមុខ
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              មាន{" "}
              <span className="font-bold text-blue-600">
                {filteredCompanies.length}
              </span>{" "}
              ក្រុមហ៊ុនកំពុងជ្រើសរើសបុគ្គលិកសកម្ម
            </p>
          </div>

          <div className="relative w-full md:w-96">
            <div className="bg-slate-50 border border-slate-200 rounded-xl flex items-center px-4 py-1 hover:border-slate-300 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
              <Search className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
              <input
                type="text"
                placeholder="ស្វែងរកឈ្មោះក្រុមហ៊ុន ឬ វិស័យ..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full py-2.5 bg-transparent outline-none text-sm text-slate-800 placeholder-slate-400 font-medium"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="text-xs text-slate-400 hover:text-slate-600 font-semibold px-1.5 py-0.5"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Company Card Grid or Empty State */}
        {filteredCompanies.length === 0 ? (
          <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-12 text-center max-w-lg mx-auto my-12">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mx-auto mb-4">
              <Building2 className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              មិនរកឃើញក្រុមហ៊ុនឡើយ
            </h3>
            <p className="text-slate-500 text-sm mb-6">
              {searchTerm
                ? "សូមព្យាយាមកែតម្រូវពាក្យគន្លឹះនៃការស្វែងរករបស់អ្នកឡើងវិញ"
                : "មិនទាន់មានក្រុមហ៊ុននៅក្នុងប្រព័ន្ធនៅឡើយទេ"}
            </p>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="px-5 py-2.5 text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-all"
              >
                លុបការស្វែងរក
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
            {filteredCompanies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Companies;
