import React, { useState, useEffect } from "react";
import { contacts } from "../services/api";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isInteractive, setIsInteractive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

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

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = "សូមបញ្ចូលឈ្មោះរបស់អ្នក";
    if (!formData.email) newErrors.email = "សូមបញ្ចូលអ៊ីមែលរបស់អ្នក";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "ទម្រង់អ៊ីមែលមិនត្រឹមត្រូវឡើយ";
    if (!formData.subject) newErrors.subject = "សូមបញ្ចូលប្រធានបទ";
    if (!formData.message) newErrors.message = "សូមបញ្ចូលខ្លឹមសារសារ";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await contacts.submit(formData);
      toast.success("ផ្ញើសារបានជោគជ័យ!");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      toast.error(error.response?.data?.message || "បរាជ័យក្នុងការផ្ញើសារ");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen text-slate-800 py-12 px-4 sm:px-6 lg:px-8 font-['Kantumruy_Pro',sans-serif]">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Section Header */}
        <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-bold tracking-wide uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" /> ទំនាក់ទំនងមកកាន់ពួកយើង
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            ទាក់ទងយើង
          </h1>
          <p className="text-slate-500 text-sm sm:text-base mt-2 max-w-2xl font-normal leading-relaxed">
            មានសំណួរ ឬមតិយោបល់ផ្សេងៗមែនទេ? ពួកយើងរីករាយនឹងទទួលស្តាប់ពីអ្នក។
            សូមបំពេញទម្រង់ខាងក្រោម ពួកយើងនឹងឆ្លើយតបទៅវិញឱ្យបានឆាប់បំផុត។
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Contact Form Card */}
          <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <span className="p-2 rounded-xl bg-blue-50 border border-blue-100 text-blue-600">
                <MessageSquare className="w-5 h-5" />
              </span>
              ផ្ញើសារមកកាន់យើង
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  ឈ្មោះ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.name ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                  }`}
                  placeholder="បញ្ចូលឈ្មោះរបស់អ្នក"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-rose-500 font-medium">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  អ៊ីមែល <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.email ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                  }`}
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-500 font-medium">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  ប្រធានបទ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={(e) =>
                    setFormData({ ...formData, subject: e.target.value })
                  }
                  className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 font-medium focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.subject ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                  }`}
                  placeholder="បញ្ចូលប្រធានបទ"
                />
                {errors.subject && (
                  <p className="mt-1 text-xs text-rose-500 font-medium">
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  សាររបស់អ្នក <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows="5"
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  className={`w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 font-normal focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all ${
                    errors.message ? "border-rose-400 ring-2 ring-rose-400/20" : ""
                  }`}
                  placeholder="សរសេរព័ត៌មានលម្អិតនៅទីនេះ..."
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-rose-500 font-medium">
                    {errors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    កំពុងផ្ញើ...
                  </>
                ) : (
                  <>
                    ផ្ញើសារ
                    <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Contact Details & Map Card */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-900 mb-6">
                ព័ត៌មានទំនាក់ទំនង
              </h2>
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-blue-600">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      អ៊ីមែល
                    </p>
                    <a
                      href="https://web.facebook.com/etectrainingcenter"
                      className="text-sm font-bold text-slate-800 hover:text-blue-600 transition-colors"
                    >
                      eteccenter@gmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-blue-600">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      លេខទូរស័ព្ទ
                    </p>
                    <a
                      href="tel:+85585217721"
                      className="text-sm font-bold text-slate-800 hover:text-blue-600 transition-colors"
                    >
                      +855 (85) 217-721
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-blue-600">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      អាសយដ្ឋាន
                    </p>
                    <p className="text-sm font-bold text-slate-800">
                      រាជធានីភ្នំពេញ, ព្រះរាជាណាចក្រកម្ពុជា
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map View */}
            <div className="bg-white border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                ទីតាំងនៅលើផែនទី
              </h2>
              <div
                className="relative w-full h-64 sm:h-80 rounded-xl overflow-hidden border border-slate-200 p-1"
                onMouseLeave={() => setIsInteractive(false)}
              >
                {!isInteractive && (
                  <div
                    onClick={() => setIsInteractive(true)}
                    className="absolute inset-0 z-10 bg-transparent cursor-pointer flex items-end justify-center p-3"
                  >
                    <span className="bg-white/90 backdrop-blur-sm border border-slate-200 text-slate-700 text-xs px-3.5 py-1.5 font-bold rounded-lg pointer-events-none sm:hidden shadow-sm">
                      ចុចលើទីនេះដើម្បីបញ្ជាផែនទី (Tap to interact)
                    </span>
                  </div>
                )}

                <iframe
                  title="ETEC Center Location"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3908.855540542754!2d104.88799717481716!3d11.562211988638346!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x310951adb4d4041d%3A0x8a90e729f62ad800!2sETEC%20Center!5e0!3m2!1sen!2skh!4v1788199899899!5m2!1sen!2skh"
                  className={`w-full h-full rounded-lg border-0 ${!isInteractive ? "pointer-events-none" : "pointer-events-auto"}`}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
