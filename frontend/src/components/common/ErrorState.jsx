import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

const ErrorState = ({
  message = "មានបញ្ហាមិនប្រក្រតីបានកើតឡើង",
  description = "យើងបានជួបប្រទះកំហុស ក្នុងអំឡុងពេលផ្ទុកមាតិកានេះ។",
  onRetry,
}) => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center font-['Kantumruy_Pro',sans-serif] p-4">
      <div className="bg-white border border-slate-200/80 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.08)] rounded-3xl p-8 max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center mx-auto mb-4 text-rose-500 shadow-sm">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">{message}</h2>
        <p className="text-slate-500 text-sm mb-6 font-normal">{description}</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-bold shadow-md shadow-blue-500/25 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            ព្យាយាមម្តងទៀត
          </button>
        )}
      </div>
    </div>
  );
};

export default ErrorState;
