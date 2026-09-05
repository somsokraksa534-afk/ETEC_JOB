import React, { useState, useEffect } from "react";
import { resumes } from "../../services/api";
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Plus,
  CheckCircle2,
  AlertCircle,
  Eye,
  File,
  X,
  Loader2,
  Sparkles,
  FileUp,
  Star,
  Check,
} from "lucide-react";
import toast from "react-hot-toast";

const Resume = () => {
  const [resumeList, setResumeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    file: null,
    summary: "",
  });

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const response = await resumes.getAll();
      const rawData = response?.data?.data;
      const list = Array.isArray(rawData)
        ? rawData
        : Array.isArray(rawData?.data)
          ? rawData.data
          : [];
      setResumeList(list);
    } catch (error) {
      console.error("Error fetching resumes:", error);
      toast.error("មិនអាចទាញយកប្រវត្តិរូបសង្ខេបបានទេ");
    } finally {
      setLoading(false);
    }
  };

  const validateAndSetFile = (file) => {
    if (!file) return;

    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!validTypes.includes(file.type)) {
      toast.error("សូមជ្រើសរើសឯកសារប្រភេទ PDF ឬ Word document");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("ទំហំឯកសារត្រូវតែតូចជាង 5MB");
      return;
    }

    setFormData((prev) => ({ ...prev, file }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    validateAndSetFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    validateAndSetFile(file);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!formData.file || !formData.title) {
      toast.error("សូមបញ្ចូលចំណងជើង និងជ្រើសរើសឯកសារ");
      return;
    }

    setUploading(true);
    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("file", formData.file);
      if (formData.summary) data.append("summary", formData.summary);

      await resumes.create(data);
      toast.success("បានរក្សាទុកប្រវត្តិរូបសង្ខេបជោគជ័យ!");
      setFormData({ title: "", file: null, summary: "" });
      setShowUpload(false);
      fetchResumes();
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "បរាជ័យក្នុងការបង្ហោះប្រវត្តិរូបសង្ខេប",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("តើអ្នកប្រាកដជាចង់លុបប្រវត្តិរូបសង្ខេបនេះមែនទេ?"))
      return;
    try {
      await resumes.delete(id);
      toast.success("បានលុបប្រវត្តិរូបសង្ខេបជោគជ័យ");
      fetchResumes();
    } catch (error) {
      toast.error("បរាជ័យក្នុងការលុបប្រវត្តិរូបសង្ខេប");
    }
  };

  const handleDownload = async (id) => {
    try {
      const response = await resumes.download(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      const resume = resumeList.find((r) => r.id === id);
      link.setAttribute("download", `${resume?.title || "resume"}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error("បរាជ័យក្នុងការទាញយកឯកសារ");
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await resumes.setDefault(id);
      toast.success("បានកំណត់ជាប្រវត្តិរូបដើមជោគជ័យ");
      fetchResumes();
    } catch (error) {
      toast.error("បរាជ័យក្នុងការកំណត់ជាប្រវត្តិរូបដើម");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-9 h-9 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500">
            កំពុងទាញយកប្រវត្តិរូប...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            ប្រវត្តិរូបសង្ខេបរបស់ខ្ញុំ
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100">
              <Sparkles className="w-3 h-3" />
              {resumeList.length} ឯកសារ
            </span>
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            គ្រប់គ្រង និងរក្សាទុកប្រវត្តិរូបសង្ខេប (CV/Resume)
            សម្រាប់ដាក់ពាក្យសុំការងារ
          </p>
        </div>

        <button
          onClick={() => setShowUpload(!showUpload)}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-semibold text-sm transition-all duration-200 ${
            showUpload
              ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
              : "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30"
          }`}
        >
          {showUpload ? (
            <>
              <X className="w-4 h-4" />
              បោះបង់
            </>
          ) : (
            <>
              <Plus className="w-4 h-4" />
              បង្ហោះប្រវត្តិរូបថ្មី
            </>
          )}
        </button>
      </div>

      {/* Upload Form Modal/Card */}
      {showUpload && (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-xl shadow-slate-100/50 transition-all duration-300">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              <FileUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                បង្ហោះប្រវត្តិរូបសង្ខេបថ្មី
              </h2>
              <p className="text-xs text-slate-500">
                ជ្រើសរើសឯកសារ PDF ឬ Word ដើម្បីរក្សាទុកក្នុងប្រព័ន្ធ
              </p>
            </div>
          </div>

          <form onSubmit={handleUpload} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                ចំណងជើងប្រវត្តិរូប <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                placeholder="ឧ. Senior Frontend Developer Resume"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                ជ្រើសរើសឯកសារ <span className="text-red-500">*</span>
              </label>

              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-3xl p-8 text-center transition-all duration-200 ${
                  isDragging
                    ? "border-blue-500 bg-blue-50/50 scale-[0.99]"
                    : formData.file
                      ? "border-emerald-400 bg-emerald-50/30"
                      : "border-slate-200 hover:border-blue-400 hover:bg-slate-50/50"
                }`}
              >
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />

                <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
                  {formData.file ? (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                        <Check className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-slate-800 mt-1">
                        {formData.file.name}
                      </p>
                      <p className="text-xs text-emerald-600 font-medium">
                        {(formData.file.size / (1024 * 1024)).toFixed(2)} MB •
                        រួចរាល់សម្រាប់ការបង្ហោះ
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Upload className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-slate-800 mt-1">
                        ចុចដើម្បីជ្រើសរើស ឬទាញទម្លាក់ឯកសារនៅទីនេះ
                      </p>
                      <p className="text-xs text-slate-400 font-medium">
                        គាំទ្រប្រភេទ PDF, DOC, DOCX (អតិបរមា 5MB)
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                ការពិពណ៌នាសង្ខេប (មិនតម្រូវ)
              </label>
              <textarea
                rows="3"
                value={formData.summary}
                onChange={(e) =>
                  setFormData({ ...formData, summary: e.target.value })
                }
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                placeholder="រៀបរាប់សង្ខេបអំពីចំណុចសំខាន់ៗនៃប្រវត្តិរូបសង្ខេបនេះ..."
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={uploading}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    កំពុងបង្ហោះឯកសារ...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    រក្សាទុកប្រវត្តិរូបសង្ខេប
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Resume List Container */}
      {resumeList.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-3xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-blue-50 border border-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-600">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            មិនទាន់មានប្រវត្តិរូបសង្ខេបនៅឡើយទេ
          </h3>
          <p className="text-slate-500 text-sm max-w-md mx-auto mt-2 font-medium">
            បង្ហោះប្រវត្តិរូបសង្ខេបដំបូងរបស់អ្នក
            ដើម្បីចាប់ផ្តើមដាក់ពាក្យសុំការងារផ្សេងៗ។
          </p>
          <button
            onClick={() => setShowUpload(true)}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            បង្ហោះប្រវត្តិរូបឥឡូវនេះ
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {resumeList.map((resume) => (
            <div
              key={resume.id}
              className={`group bg-white rounded-3xl border p-5 sm:p-6 transition-all duration-200 hover:shadow-xl hover:shadow-slate-100 ${
                resume.is_default
                  ? "border-blue-500/50 bg-gradient-to-r from-blue-50/20 to-transparent"
                  : "border-slate-200/80 hover:border-slate-300"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 font-bold transition-colors ${
                      resume.is_default
                        ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                        : "bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600"
                    }`}
                  >
                    <File className="w-6 h-6" />
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-slate-900 text-base truncate">
                        {resume.title}
                      </h3>
                      {resume.is_default && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Star className="w-3 h-3 fill-emerald-600" />
                          ប្រវត្តិរូបដើម (Default)
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-medium text-slate-400">
                      បានបង្ហោះនៅថ្ងៃទី{" "}
                      {new Date(resume.created_at).toLocaleDateString("km-KH", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>

                    {resume.summary && (
                      <p className="text-sm text-slate-600 font-medium pt-1 line-clamp-2">
                        {resume.summary}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions Toolbar */}
                <div className="flex items-center gap-2 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 justify-end">
                  {!resume.is_default && (
                    <button
                      onClick={() => handleSetDefault(resume.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
                      title="កំណត់ជាប្រវត្តិរូបដើម"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="hidden lg:inline">កំណត់ជាដើម</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleDownload(resume.id)}
                    className="p-2.5 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    title="ទាញយកឯកសារ"
                  >
                    <Download className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(resume.id)}
                    className="p-2.5 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="លុបឯកសារ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Resume;
