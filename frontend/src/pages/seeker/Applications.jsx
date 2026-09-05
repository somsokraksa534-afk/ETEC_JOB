import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { applications, messages } from "../../services/api";
import {
  Briefcase,
  Clock,
  MapPin,
  DollarSign,
  Edit3,
  Send,
  X,
  Eye,
  Loader2,
  CheckCircle2,
  AlertCircle,
  XCircle,
} from "lucide-react";
import toast from "react-hot-toast";

const SeekerApplications = () => {
  const [appList, setAppList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [customMessage, setCustomMessage] = useState("");
  const [messageLoading, setMessageLoading] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, []);

  // Handle ESC key to close modal & lock body scroll
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setShowMessageModal(false);
    };

    if (showMessageModal) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showMessageModal]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await applications.getAll();
      let data = [];
      if (response?.data?.data && Array.isArray(response.data.data)) {
        data = response.data.data;
      } else if (response?.data && Array.isArray(response.data)) {
        data = response.data;
      }
      setAppList(data);
    } catch (err) {
      console.error("Error fetching applications:", err);
      toast.error("មិនអាចទាញយកទិន្នន័យពាក្យសុំបានទេ");
      setAppList([]);
    } finally {
      setLoading(false);
    }
  };

  const openMessageModal = (app) => {
    setSelectedApp(app);
    setCustomMessage(
      `ជម្រាបសួរ ខ្ញុំមានចាប់អារម្មណ៍លើតំណែង "${app?.job?.title}" នៅក្រុមហ៊ុន ${app?.job?.company?.name}។ ខ្ញុំបានដាក់ពាក្យរួចហើយ ហើយចង់ពិភាក្សាបន្ថែម។`,
    );
    setShowMessageModal(true);
  };

  const handleSendMessage = async () => {
    if (!selectedApp || !customMessage.trim()) {
      toast.error("សូមបញ្ចូលសាររបស់អ្នក");
      return;
    }

    const employerId = selectedApp.job?.company?.user_id;
    if (!employerId) {
      toast.error("មិនអាចស្វែងរកព័ត៌មានទំនាក់ទំនងរបស់ក្រុមហ៊ុនបានទេ");
      return;
    }

    setMessageLoading(true);
    try {
      await messages.send({
        receiver_id: employerId,
        application_id: selectedApp.id,
        message: customMessage.trim(),
      });
      toast.success("ផ្ញើសារជោគជ័យ!");
      setShowMessageModal(false);
    } catch (err) {
      console.error("Error sending message:", err);
      toast.error("ការផ្ញើសារបរាជ័យ សូមព្យាយាមម្តងទៀត");
    } finally {
      setMessageLoading(false);
    }
  };

  // Safe mapping for dynamic Tailwind classes with Khmer labels
  const getStatusConfig = (status) => {
    const configs = {
      pending: {
        badge: "bg-amber-50 text-amber-700 border-amber-200",
        label: "រង់ចាំការពិនិត្យ",
        icon: Clock,
      },
      reviewing: {
        badge: "bg-blue-50 text-blue-700 border-blue-200",
        label: "កំពុងពិនិត្យ",
        icon: AlertCircle,
      },
      shortlisted: {
        badge: "bg-purple-50 text-purple-700 border-purple-200",
        label: "បានជ្រើសរើសដំបូង",
        icon: CheckCircle2,
      },
      interview: {
        badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
        label: "បានកំណត់កាលបរិច្ឆេទសម្ភាសន៍",
        icon: CheckCircle2,
      },
      accepted: {
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
        label: "ត្រូវបានទទួលយក 🎉",
        icon: CheckCircle2,
      },
      rejected: {
        badge: "bg-rose-50 text-rose-700 border-rose-200",
        label: "មិនត្រូវបានជ្រើសរើស",
        icon: XCircle,
      },
    };
    return configs[status] || configs.pending;
  };

  const filteredApps =
    filter === "all"
      ? appList
      : appList.filter((app) => app?.status === filter);

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center h-72 space-y-3">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">
          កំពុងទាញយកទិន្នន័យពាក្យសុំរបស់អ្នក...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header & Filter Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            ពាក្យសុំការងាររបស់ខ្ញុំ
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            អ្នកបានដាក់ពាក្យចំនួន{" "}
            <span className="font-bold text-slate-700">{appList.length}</span>{" "}
            កន្លែង
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor="filter-select"
            className="text-xs font-semibold text-slate-500 uppercase"
          >
            តម្រង៖
          </label>
          <select
            id="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
          >
            <option value="all">ស្ថានភាពទាំងឡាយ ({appList.length})</option>
            <option value="pending">រង់ចាំការពិនិត្យ</option>
            <option value="reviewing">កំពុងពិនិត្យ</option>
            <option value="shortlisted">បានជ្រើសរើសដំបូង</option>
            <option value="interview">សម្ភាសន៍</option>
            <option value="accepted">ត្រូវបានទទួលយក</option>
            <option value="rejected">មិនត្រូវបានជ្រើសរើស</option>
          </select>
        </div>
      </div>

      {/* Applications List or Empty State */}
      {filteredApps.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-400">
            <Briefcase className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            មិនរកឃើញពាក្យសុំការងារទេ
          </h3>
          <p className="text-slate-500 text-sm max-w-sm mx-auto mt-1">
            {filter === "all"
              ? "អ្នកមិនទាន់បានដាក់ពាក្យសុំការងារណាមួយនៅឡើយទេ។"
              : `មិនមានពាក្យសុំដែលមានស្ថានភាព "${getStatusConfig(filter).label}" នៅឡើយទេ។`}
          </p>
          <Link
            to="/jobs"
            className="mt-6 inline-flex items-center justify-center px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all shadow-sm shadow-blue-500/20"
          >
            ស្វែងរកការងារបន្ថែម
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const statusConfig = getStatusConfig(app?.status);
            const StatusIcon = statusConfig.icon;
            const canMessage = [
              "accepted",
              "interview",
              "shortlisted",
            ].includes(app?.status);

            return (
              <div
                key={app.id}
                className="bg-white border border-slate-200/80 hover:border-blue-200 rounded-2xl p-6 transition-all duration-200 shadow-sm hover:shadow-md group"
              >
                <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        <Link to={`/jobs/${app.job?.id}`}>
                          {app.job?.title || "មិនស្គាល់តំណែងការងារ"}
                        </Link>
                      </h3>
                    </div>

                    <p className="text-sm font-semibold text-slate-600">
                      {app.job?.company?.name || "មិនស្គាល់ឈ្មោះក្រុមហ៊ុន"}
                    </p>

                    <div className="flex flex-wrap items-center gap-y-2 gap-x-4 text-xs font-medium text-slate-500 pt-1">
                      {app.job?.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {app.job.location}
                        </span>
                      )}
                      {app.job?.salary_min && app.job?.salary_max && (
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-3.5 h-3.5 text-slate-400" />$
                          {app.job.salary_min.toLocaleString()} - $
                          {app.job.salary_max.toLocaleString()}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        បានដាក់ពាក្យនៅ៖{" "}
                        {app.applied_at
                          ? new Date(app.applied_at).toLocaleDateString("km-KH")
                          : "N/A"}
                      </span>
                    </div>
                  </div>

                  {/* Actions & Badges */}
                  <div className="flex items-center gap-2.5 self-start shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${statusConfig.badge}`}
                    >
                      <StatusIcon className="w-3.5 h-3.5" />
                      {statusConfig.label}
                    </span>

                    {canMessage && (
                      <button
                        onClick={() => openMessageModal(app)}
                        className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        ផ្ញើសារ
                      </button>
                    )}

                    <Link
                      to={`/jobs/${app.job?.id}`}
                      className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                      title="មើលព័ត៌មានលម្អិតការងារ"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modern Accessible Message Modal */}
      {showMessageModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowMessageModal(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-100 transform transition-all animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">
                ផ្ញើសារផ្ទាល់
              </h3>
              <button
                onClick={() => setShowMessageModal(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Close Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Context Box */}
            {selectedApp && (
              <div className="my-5 p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-sm">
                <p className="font-bold text-slate-900">
                  {selectedApp.job?.title}
                </p>
                <p className="text-slate-600 font-medium text-xs mt-0.5">
                  {selectedApp.job?.company?.name}
                </p>
              </div>
            )}

            {/* Form Input */}
            <div className="space-y-2 mb-6">
              <label
                htmlFor="message-text"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600"
              >
                សាររបស់អ្នក
              </label>
              <textarea
                id="message-text"
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                rows={5}
                className="w-full p-3.5 border border-slate-200 rounded-2xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-y"
                placeholder="សរសេរសាររបស់អ្នកទៅកាន់ក្រុមការងារជ្រើសរើសបុគ្គលិក..."
              />
              <div className="flex justify-end text-xs text-slate-400 font-medium">
                {customMessage.length} តួអក្សរ
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowMessageModal(false)}
                className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-all"
              >
                បោះបង់
              </button>
              <button
                type="button"
                onClick={handleSendMessage}
                disabled={messageLoading || !customMessage.trim()}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-2 transition-all shadow-sm shadow-blue-500/20"
              >
                {messageLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    កំពុងផ្ញើ...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    ផ្ញើសារ
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeekerApplications;
